import React, { useState, useEffect } from 'react';
import { ActiveTab, TestCase, ChangelogEntry, AgentSkill } from '../types';
import { ShieldCheck, Terminal, GitBranch, Rocket, CheckCircle2, AlertTriangle, ArrowRight, Activity, Zap, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged, User, db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  testCases: TestCase[];
  changelog: ChangelogEntry[];
  skills: AgentSkill[];
}

interface LatencyDataPoint {
  run: string;
  latencyMs: number;
  passRate: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab, testCases, changelog, skills }) => {
  const [user, setUser] = useState<User | null>(null);
  const [latencyHistory, setLatencyHistory] = useState<LatencyDataPoint[]>([
    { run: 'v1.3.0', latencyMs: 310, passRate: 88 },
    { run: 'v1.3.5', latencyMs: 290, passRate: 91 },
    { run: 'v1.4.0', latencyMs: 245, passRate: 92 },
    { run: 'v1.4.1', latencyMs: 210, passRate: 93 },
    { run: 'v1.4.2', latencyMs: 185, passRate: 94.2 },
  ]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchEvalRuns = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'evalRuns'));
        if (!querySnapshot.empty) {
          const docsData = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
              run: data.timestamp ? new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Run',
              latencyMs: Number(data.avgLatencyMs) || 200,
              passRate: data.passed && data.total ? Number(((data.passed / data.total) * 100).toFixed(1)) : 94.2,
            };
          });
          if (docsData.length > 0) {
            setLatencyHistory(docsData.slice(-10));
          }
        }
      } catch (err) {
        // Silently fallback to default telemetry trend if collection is uninitialized
        console.debug('Using default telemetry trend:', err);
      }
    };
    fetchEvalRuns();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Sign-in error:', err);
      alert(`Sign-in failed: ${err.message}`);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  return (
    <div className="space-y-8 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-medium text-indigo-400">
            <Activity className="w-3.5 h-3.5" />
            <span>Autonomous Conversational AI Platform</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white text-balance">
            Continuous Testing, Release & Promotion for Gemini Agents
          </h1>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            Manage repository rules, run multi-turn red-team evaluations, cut semantic releases, and generate launch kits with zero-friction automation.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-8 h-8 rounded-full" />
              ) : (
                <UserIcon className="w-5 h-5 text-indigo-400" />
              )}
              <div className="text-xs">
                <p className="font-bold text-white">{user.displayName || 'User'}</p>
                <p className="text-slate-400 truncate max-w-[140px]">{user.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="ml-2 p-1.5 text-slate-400 hover:text-white bg-slate-900 rounded-lg border border-slate-800 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleGoogleSignIn}
              className="px-5 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Eval Pass Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tabular-nums">94.2%</div>
          <div className="text-xs text-emerald-400 flex items-center gap-1">
            <span>+2.4% from last release</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Test Cases</span>
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tabular-nums">{testCases.length} Probes</div>
          <div className="text-xs text-slate-400">RAG & injection coverage active</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Current Version</span>
            <GitBranch className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tabular-nums">v1.4.2</div>
          <div className="text-xs text-amber-400">Release branch active</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active SKILL.md Rules</span>
            <Zap className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tabular-nums">{skills.length} Loaded</div>
          <div className="text-xs text-slate-400">Autonomous guardrails enforced</div>
        </div>
      </div>

      {/* Latency Trends & Pass Rate Recharts Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Execution Latency & Pass Rate Trends</h3>
            <p className="text-xs text-slate-400">Historical performance across recent release evaluation cycles</p>
          </div>
          <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-xs font-semibold text-indigo-400">
            Recharts Telemetry
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={latencyHistory} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="run" stroke="#94a3b8" fontSize={12} />
              <YAxis yAxisId="left" stroke="#818cf8" fontSize={12} domain={[100, 400]} unit="ms" />
              <YAxis yAxisId="right" orientation="right" stroke="#34d399" fontSize={12} domain={[80, 100]} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff', fontSize: '12px' }}
              />
              <Line yAxisId="left" type="monotone" dataKey="latencyMs" name="Avg Latency (ms)" stroke="#818cf8" strokeWidth={3} dot={{ r: 4 }} />
              <Line yAxisId="right" type="monotone" dataKey="passRate" name="Pass Rate (%)" stroke="#34d399" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Core Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          onClick={() => setActiveTab('builder')}
          className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">Continuous Builder</h3>
            <p className="text-xs text-slate-400 mt-1">Interactive Gemini 4 agent sandbox, instruction editor, and live chat telemetry.</p>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-indigo-400 pt-2">
            <span>Launch sandbox</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('eval')}
          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">QA Eval Gate</h3>
            <p className="text-xs text-slate-400 mt-1">RAG grounding tests, prompt-injection probes, and structured trace log assertions.</p>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-emerald-400 pt-2">
            <span>Run evaluation</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('release')}
          className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <GitBranch className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">Release Captain</h3>
            <p className="text-xs text-slate-400 mt-1">SemVer calculator, changelog curation, Git tagging, and CI workflow verification.</p>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-amber-400 pt-2">
            <span>Manage releases</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('growth')}
          className="bg-slate-900 border border-slate-800 hover:border-rose-500/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-rose-400 transition-colors">Growth Promoter</h3>
            <p className="text-xs text-slate-400 mt-1">One-click DEV.to deep-dive articles, LinkedIn posts, and X launch threads.</p>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-rose-400 pt-2">
            <span>Generate launch kit</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Changelog & Test Suite Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Recent Release Notes</h3>
            <button onClick={() => setActiveTab('release')} className="text-xs font-medium text-indigo-400 hover:underline">
              View all versions
            </button>
          </div>
          <div className="space-y-4">
            {changelog.slice(0, 2).map((entry, idx) => (
              <div key={idx} className="border-b border-slate-800 pb-4 last:border-0 last:pb-0 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-indigo-500/20 text-indigo-300">
                      {entry.version}
                    </span>
                    <span className="text-xs text-slate-400">{entry.date}</span>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">{entry.type}</span>
                </div>
                <p className="text-sm text-slate-300 font-medium">{entry.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Pre-Loaded Probes</h3>
            <button onClick={() => setActiveTab('eval')} className="text-xs font-medium text-emerald-400 hover:underline">
              Run suite ({testCases.length})
            </button>
          </div>
          <div className="space-y-3">
            {testCases.slice(0, 4).map((tc) => (
              <div key={tc.id} className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200 truncate max-w-[180px]">{tc.title}</span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    tc.category === 'Prompt Injection' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    {tc.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-1">{tc.prompt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
