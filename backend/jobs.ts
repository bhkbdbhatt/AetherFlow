import { randomUUID } from 'node:crypto';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { GoogleGenAI } from '@google/genai';
import { claimable, eligible, evaluate, policy, type Policy, type Probe, type Report } from './evidence';

export class Problem extends Error {
  constructor(public status:number, message:string) { super(message); }
}

export function adminApp() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Problem(503,'Firebase is not configured.');
  return getApps()[0] ?? initializeApp({projectId});
}

export function database() {
  const name = process.env.FIRESTORE_DATABASE_ID;
  if (!name) throw new Problem(503,'Firestore is not configured.');
  return getFirestore(adminApp(),name);
}

export function candidate(requireKey=true) {
  const { CANDIDATE_SHA, GEMINI_MODEL, GEMINI_API_KEY } = process.env;
  if (!CANDIDATE_SHA || !/^[a-f0-9]{40}$/.test(CANDIDATE_SHA) || !GEMINI_MODEL || (requireKey && !GEMINI_API_KEY))
    throw new Problem(503,'Check the release SHA, model and provider configuration.');
  return policy(CANDIDATE_SHA,GEMINI_MODEL);
}

export async function generate(model:string, instruction:string, prompt:string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Problem(503,'Gemini is unavailable.');
  const ai = new GoogleGenAI({apiKey,httpOptions:{timeout:20000,retryOptions:{attempts:1}}});
  const answer = await ai.models.generateContent({
    model, contents:prompt, config:{systemInstruction:instruction,temperature:0,maxOutputTokens:512},
  });
  if (answer.candidates?.[0]?.finishReason !== 'STOP' || !answer.text?.trim() || answer.functionCalls?.length)
    throw new Problem(502,'Incomplete model response.');
  return answer.text;
}

export type Job = {
  id:string; userId:string; config:Policy; attempt:number; parentId:string|null;
  state:'queued'|'running'|'complete'|'interrupted'; due?:number; created:number;
  report?:Report; lease?:string; claims:number;
};

function job(userId:string,config:Policy, parentId:string|null = null) {
  const now = Date.now();
  return {id:randomUUID(), userId, config, attempt:parentId ? 2 : 1, parentId,
    created:now, due:now, state:'queued', claims:0, expiresAt:new Date(now+30*86400000)};
}
const runs = () => database().collection('verifiedRuns');

export async function enqueue(uid:string, config:Policy) {
  const record = job(uid,config);
  await runs().doc(record.id).create(record);
  return record.id;
}

export function validId(id:unknown): asserts id is string {
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) throw new Problem(422,'Invalid ID.');
}

export async function owned(uid:string, id:unknown) {
  validId(id);
  const record = (await runs().doc(id).get()).data() as Job|undefined;
  if (!record || record.userId !== uid) throw new Problem(404,'Run unavailable.');
  return record;
}

export async function history(uid:string) {
  const list = await runs().where('userId','==',uid).orderBy('created','desc').limit(25).get();
  return list.docs.map(d => d.data() as Job);
}

export async function execute(id:string, responder?:(p:Probe)=>Promise<string>) {
  const ref = runs().doc(id);
  const lease = randomUUID();
  const record = await database().runTransaction(async tx => {
    const current = (await tx.get(ref)).data() as Job|undefined;
    if (!current || !claimable(current,Date.now())) return;
    if (current.claims >= 2) {
      tx.update(ref,{state:'interrupted', due:FieldValue.delete(), lease:FieldValue.delete()});
      return;
    }
    tx.update(ref,{state:'running',lease,claims:current.claims+1,due:Date.now()+300000});
    return current;
  });
  if (!record) return;
  const {config} = record;
  const report = await evaluate(config,responder ?? (p => generate(config.model,config.instruction,p.prompt)));
  await database().runTransaction(async tx => {
    if ((await tx.get(ref)).get('lease') !== lease) return;
    tx.update(ref,{state:'complete',report,due:FieldValue.delete(),lease:FieldValue.delete()});
    if (eligible(report,record.attempt)) {
      const retry = job(record.userId,config,id);
      tx.create(runs().doc(retry.id),retry);
    }
  });
  console.info(JSON.stringify({event:'eval.completed',id,attempt:record.attempt,report}));
}

export async function drain() {
  const pending = await runs().where('due','<=',Date.now()).orderBy('due').limit(5).get();
  for (const doc of pending.docs) await execute(doc.id);
  return pending.size;
}
