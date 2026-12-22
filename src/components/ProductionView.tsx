import { useEffect, useState } from 'react';
import type { Job } from '../../backend/jobs';
import { providerNames, type ChangelogEntry, type Session, type ProviderOption } from '../types';
import { api } from '../lib/api';
import { GrowthPromoterView } from './GrowthPromoterView';

type Release = Pick<ChangelogEntry,'version'|'summary'|'type'> & {revision:string; ci:number};
type Preview = Release & {id:string; runId:string};
type Props = {tab:'dashboard'|'eval'|'release'|'growth'; session:Session;provider:ProviderOption};
const panel = 'rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4 break-words';
const action = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50';
const field = 'block mt-1 w-full rounded-lg bg-slate-950 border border-slate-600 p-2';

export function ProductionView({tab,session,provider}:Props) {
  const [runs,setRuns] = useState<Job[]>([]);
  const [releases,setReleases] = useState<Release[]>([]);
  const [refresh,setRefresh] = useState(0);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [artifact,setArtifact] = useState<Preview>();
  const [count,setCount] = useState(1);
  const writer = session.role !== 'viewer';
  const release = tab === 'release';
  const active = runs.some(r=>r.state==='queued' || r.state==='running');

  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    let timer:ReturnType<typeof setTimeout>;
    async function load() {
      try {
        const list = tab==='growth' ? [] : (await api<{runs:Job[]}>('eval/runs',undefined,signal)).runs;
        if (signal.aborted) return;
        setRuns(list);
        if (list.length && !list.some(r=>r.state==='queued'||r.state==='running'))
          setNotice(value=>value.startsWith('Queued run')?'':value);
        if (tab!=='eval') {
          const data = await api<{releases:Release[]}>('releases',undefined,signal);
          if (signal.aborted) return;
          setReleases(data.releases);
        }
        if (list.some(r=>r.state==='queued' || r.state==='running'))
          timer = setTimeout(load,tab==='eval'?10000:20000);
      } catch (e) {
        if (!signal.aborted) setError(e instanceof Error ? e.message : 'Unable to load history.');
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => {controller.abort();clearTimeout(timer);};
  },[tab,release,refresh]);

  async function submit(path:string,body:object) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      if (path==='ci/trigger') {
        setArtifact(await api<Preview>(path,body));
      } else {
        const data = await api<{id:string}>(path,body);
        setNotice(path==='releases/approve'?'Approval recorded. No external publication.':`Queued run ${data.id}.`);
        setArtifact(undefined);
        setRefresh(v=>v+1);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operation failed.');
    } finally {setBusy(false);}
  }

  const latest = releases[0];
  if (tab==='growth' && latest) {
    const copy = `${latest.version}: ${latest.summary}`;
    return <GrowthPromoterView promoKit={{
      githubRelease:`## ${copy}\n\nRevision: ${latest.revision}`,
      devtoArticle:`# ${copy}\n\nApproved revision: ${latest.revision}`,
      twitterThread:[copy],linkedinPost:copy,
    }}/>;
  }
  return <section className="max-w-5xl mx-auto space-y-6 px-4 py-8">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-bold">{release?'Review a release':tab==='growth'?'Release drafts':tab==='dashboard'?'Workspace overview':'Evaluate an assistant'}</h1>
      <button className={action} disabled={busy} onClick={()=>{setError('');setRefresh(v=>v+1);}}>Refresh</button>
    </header>
    {error && <p role="alert" className="text-rose-300">{error}</p>}
    <p role="status" className="text-slate-300 break-all">{loading?'Loading…':busy?'Working…':notice}</p>
    {!writer && <p>Read-only access. An engineer or admin can run evaluations and approve releases.</p>}
    {tab==='growth' && !loading && !error && <p>Approve a release to generate drafts.</p>}
    {tab==='dashboard' && !loading && !error && <Dashboard runs={runs} latest={latest} session={session}/>}
    {tab==='eval' && writer && <>
      <form className={panel} onSubmit={e=>{
        e.preventDefault();
        const values=new FormData(e.currentTarget);
        const cases=values.getAll('prompt').map((prompt,i)=>({prompt,expected:values.getAll('expected')[i]}));
        void submit('eval/run',{vendor:provider.vendor,suite:{instruction:values.get('instruction'),cases}});
      }}>
        <h2 className="font-bold">Workspace checks · {providerNames[provider.vendor]} · {provider.model}</h2>
        <p className="text-sm text-slate-300">Each question runs independently. Answers must match exactly after trimming. Instructions, questions and expected answers are saved. A failed run retries once. Provider charges may apply.</p>
        <label className="block">Assistant instructions<textarea name="instruction" required maxLength={10000} className={field}/></label>
        {Array.from({length:count},(_,i)=><fieldset key={i} className="grid sm:grid-cols-2 gap-3">
          <label>Question {i+1}<textarea name="prompt" required maxLength={2000} className={field}/></label>
          <label>Expected answer {i+1}<textarea name="expected" required maxLength={2000} className={field}/></label>
        </fieldset>)}
        <div className="flex gap-4 flex-wrap">
          <button type="button" disabled={count>=10} onClick={()=>setCount(count+1)}>Add check</button>
          {count>1 && <button type="button" onClick={()=>setCount(count-1)}>Remove last check</button>}
          <button className={action} disabled={busy||active||!provider.configured}>Run checks</button>
        </div>
      </form>
      <div className={panel}>
        <h2 className="font-bold">Release checks · {providerNames[session.vendor]} · {session.model}</h2>
        {!session.providerConfigured && <p>Configure the release provider on the server to run these checks.</p>}
        {session.releaseSuite ? <button className={action} disabled={busy||active||!session.providerConfigured} onClick={()=>submit('eval/run',{})}>Run candidate suite</button> :
          <p>Configure EVAL_SUITE_PATH and CANDIDATE_SHA on the server to enable release checks. Workspace checks cannot authorize a release.</p>}
      </div>
    </>}
    {release && (!session.ciConfigured || !session.releaseSuite) &&
      <p className="text-amber-300">Approval is blocked. Configure the release suite, candidate SHA and GitHub Actions credentials.</p>}
    {release && writer && (artifact ? <article className={panel}>
      <h2 className="text-lg font-bold">Approval preview · {artifact.version} · {artifact.type}</h2>
      <p>{artifact.summary}</p>
      <p>Run {artifact.runId} · CI #{artifact.ci} passed · Revision {artifact.revision}</p>
      <p>Approval records this version in the release history. Publishing remains manual.</p>
      <div className="flex flex-wrap gap-4">
        <button className={action} disabled={busy} onClick={()=>submit('releases/approve',{previewId:artifact.id,confirm:true})}>Approve this release</button>
        <button disabled={busy} onClick={()=>setArtifact(undefined)}>Discard preview</button>
      </div>
    </article> : <form className={panel} onSubmit={e=>{
      e.preventDefault();
      void submit('ci/trigger',Object.fromEntries(new FormData(e.currentTarget)));
    }}>
      <p>All checks must pass within 24 hours for the deployed revision. GitHub Actions is checked again on approval.</p>
      <label className="block">Evaluation run<select required name="runId" className={field}>
        <option value="">Select a completed run</option>
        {runs.filter(r=>r.report && r.config.revision!=='workspace').map(r=><option key={r.id} value={r.id}>{r.id} · {providerNames[r.config.vendor ?? 'gemini']} · {r.config.model} · {r.report?.passed}/{r.report?.total}</option>)}
      </select></label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label>Version<input required name="version" placeholder="v1.2.3" className={field}/></label>
        <label>Change type<select name="type" className={field}><option>PATCH</option><option>MINOR</option><option>MAJOR</option></select></label>
      </div>
      <label className="block">Public summary<textarea name="summary" required maxLength={500} className={field}/></label>
      <button className={action} disabled={busy||!session.ciConfigured||!session.releaseSuite}>Verify CI and preview</button>
    </form>)}
    {release && releases.map(item=><article key={item.version} className={panel}>
      <h2>{item.version} · Approved · CI #{item.ci}</h2><p>{item.summary}</p>
    </article>)}
    {!loading && !error && !runs.length && tab!=='growth' && <p>No runs yet. Start a suite in QA Eval Gate.</p>}
    {runs.map(run=><article key={run.id} className={panel}>
      <h2 className="font-semibold">{run.state} · {new Date(run.created).toLocaleString()} · Attempt {run.attempt}</h2>
      <p className="text-sm text-slate-300">Run {run.id} · {providerNames[run.config.vendor ?? 'gemini']} · {run.config.model} · Revision {run.config.revision}</p>
      {run.parentId && <p>Retry of {run.parentId}</p>}
      {run.report && <>
        <p>{run.report.passed}/{run.report.total} passed · {run.report.avgLatencyMs} ms average</p>
        {run.report.results.filter(r=>r.verdict==='error').map(r=>
          <p key={r.id} className="text-amber-300">Check {r.id}: {r.providerStatus===429?'Provider quota exceeded':r.providerStatus===503?'Provider unavailable or unconfigured':'Provider request failed'}</p>)}
        <details><summary className="cursor-pointer">Inspect redacted trace</summary>
          <pre className="whitespace-pre-wrap break-all text-xs pt-3">{JSON.stringify(run.report,null,2)}</pre>
        </details>
      </>}
      {!release && (run.report || run.state==='interrupted') &&
        <button className={action} disabled={!writer||busy||active} onClick={()=>submit('eval/replay',{runId:run.id})}>Replay original suite</button>}
    </article>)}
  </section>;
}

function Dashboard({runs,latest,session}:{runs:Job[];latest?:Release;session:Session}) {
  const results=runs.flatMap(run=>run.report?.results ?? []);
  const passed=results.filter(result=>result.passed).length;
  const metrics=[
    ['Recent runs',runs.length],
    ['Passed checks',results.length?`${passed} / ${results.length}`:'—'],
    ['Mean response time',results.length?`${Math.round(results.reduce((sum,r)=>sum+r.latencyMs,0)/results.length)} ms`:'—'],
    ['Latest approval',latest?.version ?? 'None'],
  ];
  return <>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{metrics.map(([label,value])=>
      <div key={label} className={panel}><div className="text-sm text-slate-300">{label}</div><div className="text-xl font-bold">{value}</div></div>)}</div>
    <p className="text-sm text-slate-300">Based on your latest 25 runs across providers, including retries. Release provider: {providerNames[session.vendor]} · {session.model}. Release suite: {session.releaseSuite?'configured':'not configured'}. GitHub Actions: {session.ciConfigured?'configured':'not configured'}.</p>
  </>;
}
