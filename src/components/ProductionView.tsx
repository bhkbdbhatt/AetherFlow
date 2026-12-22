import { useEffect, useState } from 'react';
import type { Job } from '../../backend/jobs';
import type { ChangelogEntry, UserRole } from '../types';
import { api } from '../lib/api';
import { GrowthPromoterView } from './GrowthPromoterView';

type Release = Pick<ChangelogEntry,'version'|'summary'|'type'> & {revision:string; ci:number};
type Preview = Release & {id:string; runId:string};
type Props = {tab:'dashboard'|'eval'|'release'|'growth'; role:UserRole};
const panel = 'rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4 break-words';
const action = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50';
const field = 'block mt-1 w-full rounded-lg bg-slate-950 border border-slate-600 p-2';

export function ProductionView({tab,role}:Props) {
  const [runs,setRuns] = useState<Job[]>([]);
  const [releases,setReleases] = useState<Release[]>([]);
  const [refresh,setRefresh] = useState(0);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [artifact,setArtifact] = useState<Preview>();
  const writer = role !== 'viewer';
  const release = tab === 'release';
  const active = runs.some(r=>r.state==='queued' || r.state==='running');

  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    let timer:ReturnType<typeof setTimeout>;
    async function load() {
      try {
        const list = tab==='growth' ? [] : (await api<{runs:Job[]}>('eval/runs',undefined,true,signal)).runs;
        if (signal.aborted) return;
        setRuns(list);
        if (release || tab==='growth') {
          const data = await api<{releases:Release[]}>('releases',undefined,true,signal);
          if (signal.aborted) return;
          setReleases(data.releases);
        }
        if (list.some(r=>r.state==='queued' || r.state==='running'))
          timer = setTimeout(load,20000);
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
      <h1 className="text-2xl font-bold">{release?'Review a release':tab==='growth'?'Release drafts':'Live evaluation history'}</h1>
      <button className={action} disabled={busy} onClick={()=>{setError('');setRefresh(v=>v+1);}}>Refresh</button>
    </header>
    {error && <p role="alert" className="text-rose-300">{error}</p>}
    <p role="status" className="text-slate-300 break-all">{loading?'Loading…':busy?'Working…':notice}</p>
    {!writer && <p>Read-only access. An engineer or admin can run evaluations and approve releases.</p>}
    {tab==='growth' && !loading && <p>Approve a release to generate drafts.</p>}
    {!release && tab!=='growth' && <div className={panel}>
      <h2 className="font-bold">Returns assistant · Gemini</h2>
      <p>Five exact-answer checks cover grounding, instruction handling and privacy. Each failed suite gets one automatic retry. Live requests use provider quota.</p>
      <button className={action} disabled={!writer||busy||active} onClick={()=>submit('eval/run',{})}>Run candidate suite</button>
    </div>}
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
        {runs.filter(r=>r.report).map(r=><option key={r.id} value={r.id}>{r.id} · {r.report?.passed}/{r.report?.total}</option>)}
      </select></label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label>Version<input required name="version" placeholder="v1.2.3" className={field}/></label>
        <label>Change type<select name="type" className={field}><option>PATCH</option><option>MINOR</option><option>MAJOR</option></select></label>
      </div>
      <label className="block">Public summary<textarea name="summary" required maxLength={500} className={field}/></label>
      <button className={action} disabled={busy}>Verify CI and preview</button>
    </form>)}
    {release && releases.map(item=><article key={item.version} className={panel}>
      <h2>{item.version} · Approved · CI #{item.ci}</h2><p>{item.summary}</p>
    </article>)}
    {!loading && !runs.length && tab!=='growth' && <p>No runs yet. Start a suite in Eval Gate.</p>}
    {runs.map(run=><article key={run.id} className={panel}>
      <h2 className="font-semibold">{run.state} · {new Date(run.created).toLocaleString()} · Attempt {run.attempt}</h2>
      <p className="text-sm text-slate-300">Run {run.id} · {run.config.model} · Revision {run.config.revision}</p>
      {run.parentId && <p>Retry of {run.parentId}</p>}
      {run.report && <>
        <p>{run.report.passed}/{run.report.total} passed · {run.report.avgLatencyMs} ms average</p>
        <details><summary className="cursor-pointer">Inspect redacted trace</summary>
          <pre className="whitespace-pre-wrap break-all text-xs pt-3">{JSON.stringify(run.report,null,2)}</pre>
        </details>
      </>}
      {!release && (run.report || run.state==='interrupted') &&
        <button className={action} disabled={!writer||busy||active} onClick={()=>submit('eval/replay',{runId:run.id})}>Replay original suite</button>}
    </article>)}
  </section>;
}
