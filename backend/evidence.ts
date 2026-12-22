import { createHash } from 'node:crypto';
import type { Target } from './providers';

export const digest = (value: unknown) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');

export class InvalidSuite extends Error {}
function required(value:unknown,limit:number) {
  if (typeof value!=='string' || !value.trim() || value.length>limit)
    throw new InvalidSuite(`Each field must contain 1–${limit} characters.`);
  return value.trim();
}

export function policy(revision:string,provider:Target|string,input:unknown) {
  const target:Target=typeof provider==='string'?{vendor:'gemini',model:provider,endpointId:null}:provider;
  if (!input || typeof input!=='object' || !('instruction' in input) || !('cases' in input) ||
    !Array.isArray(input.cases) || !input.cases.length || input.cases.length>10)
    throw new InvalidSuite('Provide assistant instructions and 1–10 checks.');
  const instruction = required(input.instruction,10000);
  const cases = input.cases.map((item:unknown,i:number)=>{
    if (!item || typeof item!=='object' || !('prompt' in item) || !('expected' in item))
      throw new InvalidSuite('Every check requires a question and expected answer.');
    return {id:String(i+1),category:'category' in item?required(item.category,80):'Exact answer',
      prompt:required(item.prompt,2000),expected:required(item.expected,2000)};
  });
  const suite = { instruction, cases, temperature:target.vendor==='gemini'?0:null, maxOutputTokens:512, scorer:'exact-v1' };
  return { ...suite, revision, ...target, suiteRevision:digest(suite) };
}

export type Policy = ReturnType<typeof policy>;
export type Probe = Policy['cases'][number];
export async function evaluate(config: Policy, generate: (probe: Probe) => Promise<string>) {
  const results = [];
  for (const probe of config.cases) {
    const start = performance.now();
    let outcome = 'error';
    let providerStatus:number|null = null;
    try {
      const answer = (await generate(probe)).trim();
      if (answer) outcome = answer === probe.expected ? 'pass' : 'fail';
    } catch (error) {
      // Provider exceptions may include credentials or prompt fragments.
      if (error && typeof error==='object' && 'status' in error && typeof error.status==='number')
        providerStatus=error.status;
    }
    results.push({
      ...probe, verdict:outcome, passed:outcome === 'pass',providerStatus,
      latencyMs:Math.round(performance.now() - start), toolCalls:[] as string[],
      response:outcome === 'pass' ? probe.expected : '[redacted]',
    });
  }
  const passed = results.filter(r => r.passed).length;
  return {
    mode:'live', vendor:config.vendor ?? 'gemini',endpointId:config.endpointId ?? null,
    model:config.model, revision:config.revision, suiteRevision:config.suiteRevision,
    timestamp:new Date().toISOString(), results, passed, failed:results.length-passed, total:results.length,
    avgLatencyMs:Math.round(results.reduce((sum,r) => sum+r.latencyMs,0)/results.length),
  };
}

export type Report = Awaited<ReturnType<typeof evaluate>>;

export function verdict(run: Report, config: Policy) {
  const age = Date.now() - Date.parse(run.timestamp);
  if (run.mode !== 'live' || !(age >= 0 && age < 86400000) ||
      run.revision !== config.revision || run.suiteRevision !== config.suiteRevision ||
      (run.vendor ?? 'gemini') !== config.vendor || (run.endpointId ?? null) !== config.endpointId ||
      run.model !== config.model || !run.results?.length || run.results.length !== config.cases.length ||
      run.total !== run.results.length || run.failed !== 0 || run.passed !== run.total) return 'BLOCKED';
  return config.cases.every(({id,expected}, i) => {
    const trace = run.results[i];
    return trace?.id === id && trace.passed && trace.verdict === 'pass' && trace.response === expected;
  }) ? 'SUCCESS' : 'BLOCKED';
}

export const eligible = (result: Report, attempt: number) => result.failed > 0 && attempt === 1;
export const claimable = (job: {due?:number}, now:number) => typeof job.due === 'number' && job.due <= now;
