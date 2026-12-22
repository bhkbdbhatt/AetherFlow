import { lazy, Suspense, useEffect, useState } from 'react';
import { api, setCredential } from './lib/api';
import type { ActiveTab, Session } from './types';
import { Navbar } from './components/Navbar';
import { BuilderSandboxView } from './components/BuilderSandboxView';
import { ProductionView } from './components/ProductionView';
import { NoCodeCreatorView } from './components/NoCodeCreatorView';
import { DocsHubView } from './components/DocsHubView';

const LoginModal = lazy(async()=>({default:(await import('./components/LoginModal')).LoginModal}));

export default function App() {
  const [tab,setTab]=useState<ActiveTab>('dashboard');
  const [access,setAccess]=useState<'local'|'firebase'>();
  const [session,setSession]=useState<Session>();
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState('');
  const [login,setLogin]=useState(false);

  useEffect(()=>{
    const controller=new AbortController();
    let stop:(()=>void)|undefined;
    let generation=0;
    async function connect() {
      const response=await fetch('/api/workspace',{signal:controller.signal});
      if (!response.ok) throw Error('Workspace unavailable.');
      const {auth:kind}=await response.json();
      if (controller.signal.aborted) return;
      if (kind==='local') {setAccess('local');setBusy(false);return;}
      if (kind!=='firebase') throw Error('Unknown workspace.');
      const {auth}=await import('./lib/firebase');
      if (controller.signal.aborted) return;
      setAccess('firebase');
      stop=auth.onIdTokenChanged(async user=>{
        const current=++generation;
        setSession(undefined);
        setCredential();
        setError('');
        if (!user) {setBusy(false);return;}
        setBusy(true);
        setCredential(()=>user.getIdToken());
        try {
          const result=await api<Session>('session',undefined,controller.signal);
          if (current===generation) setSession(result);
        } catch (e) {
          if (current===generation) setError(e instanceof Error?e.message:'Sign-in failed.');
        } finally {if(current===generation) setBusy(false);}
      });
    }
    void connect().catch(()=>{
      if (!controller.signal.aborted) {
        setBusy(false);
        setError('Unable to reach the workspace API. Start the Express server and reload.');
      }
    });
    return ()=>{generation++;controller.abort();stop?.();setCredential();};
  },[]);

  async function unlock(file:File) {
    setBusy(true);setError('');
    try {
      if (file.name!=='workspace.key' || file.size>100) throw Error('Select workspace.key.');
      const key=(await file.text()).trim();
      if (!/^[0-9a-f]{64}$/.test(key)) throw Error('Invalid workspace key file.');
      setCredential(async()=>key);
      setSession(await api<Session>('session'));
    } catch(e) {
      setCredential();
      setError(e instanceof Error?e.message:'Unlock failed.');
    } finally {setBusy(false);}
  }

  async function lock() {
    if (access==='firebase') await (await import('./lib/firebase')).auth.signOut();
    setCredential();setSession(undefined);setTab('dashboard');
  }

  if (!session || !access) return <main className="min-h-screen bg-slate-950 grid place-items-center p-5 text-slate-100">
    <section className="max-w-md w-full rounded-xl border border-slate-700 bg-slate-900 p-7 space-y-5">
      <h1 className="text-2xl font-bold">AetherFlow AI</h1>
      {busy && <p role="status">Connecting to your workspace…</p>}
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {!busy && access==='local' && <>
        <h2 className="text-lg font-semibold">Unlock your local workspace</h2>
        <p className="text-sm text-slate-300">Select <code>workspace.key</code> from the <code>.aetherflow</code> folder in your home directory. The server prints the full path at startup.</p>
        <label className="block text-sm">Workspace key
          <input className="block w-full mt-2 file:rounded-lg file:bg-indigo-600 file:text-white file:p-3 file:mr-3" type="file" accept=".key"
            onChange={e=>{const file=e.target.files?.[0];if(file) void unlock(file);}}/>
        </label>
        <p className="text-xs text-slate-400">The key stays in this tab’s memory and authenticates requests to the local server.</p>
      </>}
      {!busy && access==='firebase' && <>
        <p>Sign in with a provisioned Firebase account.</p>
        <button className="bg-indigo-600 px-4 py-2 rounded-lg" onClick={()=>setLogin(true)}>Sign in</button>
        {error && <button className="ml-4" onClick={lock}>Sign out</button>}
        {login && <Suspense fallback="Loading…"><LoginModal isOpen onClose={()=>setLogin(false)}/></Suspense>}
      </>}
      {!busy && !access && <button onClick={()=>location.reload()}>Reconnect</button>}
    </section>
  </main>;

  return <div className="min-h-screen bg-slate-950 text-slate-100">
    <Navbar activeTab={tab} setActiveTab={setTab} userRole={session.role} local={access==='local'} lock={lock}/>
    <main className="pb-16">
      {!session.providerConfigured && <p role="alert" className="text-amber-300 text-center p-4">Configure GEMINI_API_KEY and restart the server to enable generation.</p>}
      {tab==='docs'?<DocsHubView/>:
        tab==='builder' || tab==='nocode' ?
          session.role==='viewer'?<p className="text-center p-8">An engineer or administrator role is required for provider requests.</p>:
          tab==='builder'?<BuilderSandboxView model={session.model}/>:<NoCodeCreatorView/> :
          <ProductionView key={tab} tab={tab} session={session}/>}
    </main>
  </div>;
}
