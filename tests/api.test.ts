import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApi } from '../backend/api';
import { ciPassed } from '../backend/release';

test('only successful push CI for the selected candidate counts', () => {
  const run = {id:42, head_sha:'abc', event:'push', status:'completed', conclusion:'success'};
  assert.equal(ciPassed(run,'abc'),true);
  assert.equal(ciPassed(run,'xyz'),false);
  assert.equal(ciPassed({...run,status:'queued'},'abc'),false);
  assert.equal(ciPassed({...run,event:'pull_request'},'abc'),false);
});

test('require credentials and remove all simulated endpoints', async t => {
  const server = createApi().listen(0,'127.0.0.1');
  t.after(() => server.close());
  await once(server,'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw Error('No port');
  const request = (path:string, body:unknown) => fetch(`http://127.0.0.1:${address.port}/api/${path}`, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
  });
  for (const path of ['chat','eval/run','fuzz/run','ci/trigger','releases/approve']) {
    assert.equal((await request(path,{currentPassRate:100,role:'admin'})).status,401);
  }
  for (const route of ['eval/run','chat','ci/trigger','fuzz/run'])
    assert.equal((await request(`demo/${route}`,{})).status,404);
});
