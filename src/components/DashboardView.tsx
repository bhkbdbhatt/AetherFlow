import React from 'react';
import { ActiveTab, TestCase, ChangelogEntry, AgentSkill } from '../types';
import { ShieldCheck, Terminal, GitBranch, Rocket, CheckCircle2, AlertTriangle, ArrowRight, Activity, Zap } from 'lucide-react';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  testCases: TestCase[];
  changelog: ChangelogEntry[];
  skills: AgentSkill[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab, testCases, changelog, skills }) => {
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
          <button
            onClick={() => setActiveTab('builder')}
            className="px-5 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
          >
            <Terminal className="w-4 h-4" />
            Open Agent Sandbox
          </button>
          <button
            onClick={() => setActiveTab('eval')}
            className="px-5 py-3 text-sm font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            View Eval Gates
          </button>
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
            <span className="text-xs font-semibold uppercase tracking-wider">Security Vulnerabilities</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tabular-nums">0 Critical</div>
          <div className="text-xs text-slate-400">All prompt-injection probes passed</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Current Version</span>
            <GitBranch className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tabular-nums">v1.4.2</div>
          <div className="text-xs text-indigo-400">Release branch active</div>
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
