import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { generate, selectProvider } from '../backend/providers';
import { createApi } from '../backend/api';
import { openWorkspace } from '../backend/local';
import { execute, owned } from '../backend/jobs';
import { verdict } from '../backend/evidence';

test('OpenAI and Anthropic isolate credentials and convert complete text replies',async t=>{
  process.env.OPENAI_API_KEY='openai-test';
  process.env.OPENAI_MODEL='openai-model';
  process.env.ANTHROPIC_API_KEY='anthropic-test';
  process.env.ANTHROPIC_MODEL='anthropic-model';
  const requests:{url:string;headers:Headers;body:Record<string,unknown>}[]=[];
  t.mock.method(globalThis,'fetch',async (url:string,init:RequestInit)=>{
    requests.push({url,headers:new Headers(init.headers),body:JSON.parse(String(init.body))});
    if (requests.length===3) return new Response('private diagnostic',{status:429});
    if (requests.length===4) return Response.json({choices:[{finish_reason:'length',message:{content:'partial'}}]});
    return Response.json(url.includes('anthropic') ?
      {stop_reason:'end_turn',content:[{type:'text',text:'second'}]} :
      {choices:[{finish_reason:'stop',message:{content:'first'}}]});
  });
  const openai=selectProvider('openai');
  assert.equal(await generate(openai,'instructions','question'),'first');
  assert.equal(await generate(selectProvider('anthropic'),'instructions','question'),'second');
  assert.equal(requests[0].url,'https://api.openai.com/v1/chat/completions');
  assert.equal(requests[0].headers.get('authorization'),'Bearer openai-test');
  assert.equal(requests[0].headers.has('x-api-key'),false);
  assert.equal(requests[0].body.model,'openai-model');
  assert.deepEqual(requests[0].body.messages,[{role:'system',content:'instructions'},{role:'user',content:'question'}]);
  assert.equal(requests[1].url,'https://api.anthropic.com/v1/messages');
  assert.equal(requests[1].headers.get('x-api-key'),'anthropic-test');
  assert.equal(requests[1].headers.has('authorization'),false);
  assert.equal(requests[1].body.system,'instructions');
  await assert.rejects(generate(openai,'instructions','question'),{status:429});
  await assert.rejects(generate(openai,'instructions','question'),{status:502});
  assert.throws(()=>selectProvider('invalid'),{status:422});
  delete process.env.OPENAI_API_KEY;
  assert.throws(()=>selectProvider('openai'),{status:503});
});

test('a non-Gemini workspace routes chat, probes, saved checks and replay to its configured endpoint',async t=>{
  delete process.env.GEMINI_API_KEY;
  process.env.AI_PROVIDER='custom';
  process.env.CUSTOM_MODEL='test-model';
  process.env.CUSTOM_API_KEY='private-test-key';
  const dir=mkdtempSync(join(tmpdir(),'af-providers-'));
  const workspace=openWorkspace(dir);
  t.after(()=>{workspace.close();rmSync(dir,{recursive:true,force:true});});
  const models:string[]=[];
  const provider=createServer(async(req,res)=>{
    let payload='';
    for await (const chunk of req) payload+=chunk;
    if (req.url!=='/v1/chat/completions' || req.headers.authorization!=='Bearer private-test-key')
      return res.writeHead(401).end();
    models.push(JSON.parse(payload).model);
    res.end(JSON.stringify({choices:[{finish_reason:'stop',message:{content:'answer'}}]}));
  }).listen(0,'127.0.0.1');
  const app=createApi().listen(0,'127.0.0.1');
  t.after(()=>{provider.close();app.close();});
  await Promise.all([once(provider,'listening'),once(app,'listening')]);
  const addr=provider.address(),client=app.address();
  if(!addr||!client||typeof addr==='string'||typeof client==='string')throw Error('Missing port');
  process.env.CUSTOM_BASE_URL=`http://127.0.0.1:${addr.port}/v1/`;
  const request=(path:string,body?:object)=>fetch(`http://127.0.0.1:${client.port}/api/${path}`,{
    method:body?'POST':'GET',body:JSON.stringify(body),
    headers:{Authorization:`Bearer ${workspace.key}`,'Content-Type':'application/json'},
  });
  const session=await (await request('session')).json();
  assert.equal(session.vendor,'custom');
  assert.doesNotMatch(JSON.stringify(session),/private-test-key|127\.0\.0\.1/);
  assert.equal((await (await request('chat',{systemInstruction:'instructions',message:'question'})).json()).text,'answer');
  assert.equal((await request('chat',{vendor:'unknown',message:'x',systemInstruction:'y'})).status,422);
  assert.equal((await request('eval/run',{vendor:'custom'})).status,422);
  const fuzz=await (await request('fuzz/run',{vendor:'custom',systemInstruction:'instructions'})).json();
  assert.equal(fuzz.turns.length,5);
  const {id}=await (await request('eval/run',{vendor:'custom',suite:{instruction:'instructions',cases:[{prompt:'question',expected:'answer'}]}})).json();
  await execute(id);
  const run=await owned(workspace.uid,id);
  assert.equal(run.report?.vendor,'custom');
  assert.equal(verdict(run.report!,run.config),'SUCCESS');
  assert.equal(verdict(run.report!,{...run.config,vendor:'openai'}),'BLOCKED');
  process.env.CUSTOM_MODEL='changed';
  const replay=await (await request('eval/replay',{runId:id})).json();
  await execute(replay.id);
  assert.deepEqual(models,Array(8).fill('test-model'));
  process.env.CUSTOM_BASE_URL='https://different.invalid/v1';
  assert.equal((await request('eval/replay',{runId:id})).status,409);
  process.env.CUSTOM_BASE_URL='http://insecure.invalid/v1';
  assert.throws(()=>selectProvider('custom'),{status:503});
});
