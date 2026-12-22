import { randomUUID } from 'node:crypto';
import { verdict, type Policy } from './evidence';
import { database, owned, Problem, validId, type Job } from './jobs';
import { local } from './local';

type Workflow = { id:number; head_sha:string; event:string; status:string; conclusion:string };
const semver = /^v(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;
export function ciPassed(run:Workflow|undefined, sha:string) {
  return run?.head_sha === sha && run.event === 'push' && run.status === 'completed' &&
    run.conclusion === 'success' && Number.isSafeInteger(run.id);
}

async function github(sha:string) {
  const {GITHUB_REPOSITORY:repo,GITHUB_WORKFLOW_ID:workflow,GITHUB_TOKEN:token} = process.env;
  if (!repo || !/^[\w-]+\/[\w.-]+$/.test(repo) || !workflow || !/^\d+$/.test(workflow) || !token)
    throw new Problem(503,'GitHub Actions verification is not configured.');
  const url = `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/runs?head_sha=${sha}&event=push&per_page=1`;
  const res = await fetch(url,{redirect:'error',signal:AbortSignal.timeout(10000),
    headers:{Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json'}});
  if (!res.ok) throw new Problem(503,'Unable to verify CI.');
  const data = await res.json() as {workflow_runs?:Workflow[]};
  const run = data.workflow_runs?.[0];
  if (!run || !ciPassed(run,sha)) throw new Problem(409,'No passing push workflow for this revision.');
  return run.id;
}

function requireEvidence(run:Job|undefined, uid:string, config:Policy) {
  if (run?.userId !== uid || run.state !== 'complete' || !run.report || verdict(run.report,config) !== 'SUCCESS')
    throw new Problem(409,'Blocked: a fresh passing run for the current candidate is required.');
}

export async function preview(uid:string, input:Record<string,unknown>, config:Policy, check=github) {
  const {runId,version,type,summary} = input;
  validId(runId);
  if (typeof version !== 'string' || !semver.test(version) ||
      typeof type !== 'string' || !['MAJOR','MINOR','PATCH'].includes(type) ||
      typeof summary !== 'string' || !summary.trim() || summary.length>500)
    throw new Problem(422,'Enter a version like v1.2.3, bump type and summary (1–500 characters).');
  requireEvidence(await owned(uid,runId),uid,config);
  const ci = await check(config.revision);
  const artifact = {id:randomUUID(),runId,userId:uid,version,type,summary:summary.trim(),ci,
    revision:config.revision,suiteRevision:config.suiteRevision,created:Date.now(),expiresAt:new Date(Date.now()+900000)};
  if (local) local.insert('previews',artifact.id,artifact);
  else await database().collection('releasePreviews').doc(artifact.id).create(artifact);
  return artifact;
}

type Artifact = Awaited<ReturnType<typeof preview>> & {approved?:boolean};
export type Approval = Omit<Artifact,'expiresAt'> & {approvedBy:string; approvedAt:string};

export async function verifyRelease(version:string,config:Policy,check=github) {
  if (!semver.test(version)) throw new Problem(422,'Invalid release version.');
  const approval = local ? local.read<Approval>('approvals',version) :
    (await database().collection('approvedReleases').doc(version).get()).data();
  if (!approval?.approvedBy || approval.version!==version || approval.revision!==config.revision ||
      approval.suiteRevision!==config.suiteRevision || approval.approvedBy!==approval.userId)
    throw new Problem(409,'Missing matching release approval.');
  const run = await owned(approval.userId,approval.runId);
  requireEvidence(run,approval.userId,config);
  if (approval.ci !== await check(config.revision)) throw new Problem(409,'CI changed after approval.');
}

export async function approve(uid:string, id:unknown, config:Policy, check=github) {
  validId(id);
  const store = local;
  if (store) {
    const artifact = store.read<Artifact>('previews',id);
    if (!artifact || artifact.userId!==uid) throw new Problem(404,'Preview unavailable.');
    if (artifact.revision!==config.revision || artifact.ci!==await check(config.revision))
      throw new Problem(409,'CI or candidate changed. Preview again.');
    return store.atomic(()=>{
      const current = store.read<Artifact>('previews',id);
      if (!current || current.approved || current.created+900000<=Date.now() ||
          store.read('approvals',artifact.version)) throw new Problem(409,'Expired or already approved.');
      requireEvidence(store.read<Job>('runs',artifact.runId),uid,config);
      const {expiresAt,...details} = artifact;
      const entry = {...details,approvedBy:uid,approvedAt:new Date().toISOString()};
      store.insert('approvals',artifact.version,entry);
      store.insert('audit',id,{action:'release.approve',userId:uid,resourceId:artifact.version,timestamp:entry.approvedAt});
      store.update('previews',id,{...artifact,approved:true});
      return entry;
    });
  }
  const db = database();
  const ref = db.collection('releasePreviews').doc(id);
  const artifact = (await ref.get()).data();
  if (!artifact || artifact.userId !== uid) throw new Problem(404,'Preview unavailable.');
  if (artifact.revision !== config.revision || artifact.ci !== await check(config.revision))
    throw new Problem(409,'CI or candidate changed. Preview again.');
  return db.runTransaction(async tx => {
    const current = (await tx.get(ref)).data();
    if (!current || current.approved || current.created+900000 <= Date.now())
      throw new Problem(409,'Preview expired or already approved.');
    const run = await tx.get(db.collection('verifiedRuns').doc(artifact.runId));
    requireEvidence(run.data() as Job|undefined,uid,config);
    const release = db.collection('approvedReleases').doc(artifact.version);
    if ((await tx.get(release)).exists) throw new Problem(409,'Version already approved.');
    const {expiresAt, ...details} = artifact;
    const entry = {...details,approvedBy:uid,approvedAt:new Date().toISOString()};
    tx.create(release,entry);
    tx.create(db.collection('auditLog').doc(id),{action:'release.approve',userId:uid,resourceId:artifact.version,timestamp:entry.approvedAt});
    tx.update(ref,{approved:true});
    return entry;
  });
}
