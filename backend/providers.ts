import { GoogleGenAI } from '@google/genai';
import { createHash } from 'node:crypto';
import type { ChatVendor } from '../src/types';

export class Problem extends Error {
  constructor(public status:number, message:string) { super(message); }
}

export type Target = {vendor:ChatVendor; model:string; endpointId:string|null};
const vendors:ChatVendor[] = ['gemini','openai','anthropic','custom'];

function customBase() {
  const raw = process.env.CUSTOM_BASE_URL?.trim();
  if (!raw || !URL.canParse(raw)) return;
  const url = new URL(raw);
  const loopback = ['127.0.0.1','localhost','[::1]'].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash ||
      !(url.protocol==='https:' || (loopback && url.protocol==='http:'))) return;
  return url.href.replace(/\/+$/, '');
}

function settings(vendor:ChatVendor) {
  const prefix = vendor.toUpperCase();
  const model = process.env[`${prefix}_MODEL`]?.trim() || (vendor==='gemini'?'gemini-4-hydrogen':'');
  const key = process.env[`${prefix}_API_KEY`]?.trim();
  const base = vendor==='custom' ? customBase() : undefined;
  const configured = Boolean(model && (vendor==='custom' ? base : key));
  return {vendor,model,key,base,configured};
}

export function providerOptions() {
  return vendors.map(vendor=>{
    const {model,configured}=settings(vendor);
    return {vendor,model,configured};
  });
}

export const defaultVendor = () => process.env.AI_PROVIDER?.trim() || 'gemini';

export function selectProvider(value:unknown=defaultVendor(),requireKey=true):Target {
  const vendor=vendors.find(v=>v===value);
  if (!vendor) throw new Problem(422,'Unknown AI provider. Check the selection and AI_PROVIDER.');
  const {model,base,configured}=settings(vendor);
  if (!model || (vendor==='custom' && !base) || (requireKey && !configured))
    throw new Problem(503,`Check the ${vendor} provider settings on the server.`);
  return {vendor,model,endpointId:base?createHash('sha256').update(base).digest('hex'):null};
}

export function checkTarget(target:Target) {
  // Records predating provider selection were always Gemini requests.
  const current=selectProvider(target.vendor ?? 'gemini');
  if (current.endpointId!==(target.endpointId ?? null))
    throw new Problem(409,'The custom endpoint changed. Create a new run.');
  return settings(current.vendor);
}

const incomplete = () => new Problem(502,'The provider returned an incomplete or unsupported response.');

export async function generate(target:Target,instruction:string,prompt:string):Promise<string> {
  const {vendor,key,base}=checkTarget(target);
  const {model}=target;
  try {
    if (vendor==='gemini') {
      const ai=new GoogleGenAI({apiKey:key,httpOptions:{timeout:20000,retryOptions:{attempts:1}}});
      const answer=await ai.models.generateContent({
        model,contents:prompt,config:{systemInstruction:instruction,temperature:0,maxOutputTokens:512},
      });
      if (answer.candidates?.[0]?.finishReason!=='STOP' || !answer.text?.trim() || answer.functionCalls?.length)
        throw incomplete();
      return answer.text;
    }
    const anthropic=vendor==='anthropic';
    const url=anthropic?'https://api.anthropic.com/v1/messages':
      `${base ?? 'https://api.openai.com/v1'}/chat/completions`;
    const headers=new Headers({'Content-Type':'application/json'});
    if (anthropic && key) {
      headers.set('x-api-key',key);
      headers.set('anthropic-version','2023-06-01');
    } else if (key) headers.set('Authorization',`Bearer ${key}`);
    const user={role:'user',content:prompt};
    const body=anthropic ? {model,system:instruction,messages:[user],max_tokens:512} :
      {model,messages:[{role:'system',content:instruction},user],
        ...(vendor==='openai'?{max_completion_tokens:512}:{max_tokens:512})};
    const response=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),
      redirect:'error',signal:AbortSignal.timeout(20000)});
    if (!response.ok) {
      await response.body?.cancel();
      throw new Problem(response.status===429?429:response.status===503?503:502,
        `Provider rejected the request (HTTP ${response.status}). Check model access and quota.`);
    }
    const data=await response.json() as {
      content?:{type:string;text?:string}[];stop_reason?:string;
      choices?:{finish_reason:string;message?:{content?:string;tool_calls?:unknown[];refusal?:string}}[];
    };
    if (anthropic) {
      if (data.stop_reason!=='end_turn' || !Array.isArray(data.content)) throw incomplete();
      const answer=data.content.filter(block=>block.type==='text' && typeof block.text==='string')
        .map(block=>block.text).join('');
      if (!answer.trim()) throw incomplete();
      return answer;
    }
    const choice=data.choices?.[0], message=choice?.message;
    if (choice?.finish_reason!=='stop' || message?.tool_calls?.length || message?.refusal ||
        typeof message?.content!=='string' || !message.content.trim()) throw incomplete();
    return message.content;
  } catch (error) {
    if (error instanceof Problem) throw error;
    const status=error instanceof Error && 'status' in error ? error.status : undefined;
    if (status===429) throw new Problem(429,'Provider quota exceeded. Retry later.');
    throw new Problem(status===503?503:502,'Provider request failed. Check availability and server configuration.');
  }
}
