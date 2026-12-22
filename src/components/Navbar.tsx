import React from 'react';
import { ActiveTab, UserRole } from '../types';
import { Cpu, Terminal, ShieldCheck, GitBranch, Rocket, BookOpen, LogOut, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  userRole: UserRole;
  local:boolean;
  lock:()=>void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, userRole, local, lock }) => {

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30">
            <Cpu className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">
            AetherFlow AI
          </span>
        </div>

        {/* Zone 2: 4-5 concise single-line text navigation links */}
        <nav aria-label="Workspace" className="order-last flex w-full overflow-x-auto py-1 items-center gap-5 text-sm font-medium text-slate-400">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-white ${activeTab === 'dashboard' ? 'text-white font-semibold' : ''
              }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('nocode')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${activeTab === 'nocode' ? 'text-white font-semibold' : ''
              }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            No-Code Studio
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${activeTab === 'builder' ? 'text-white font-semibold' : ''
              }`}
          >
            <Terminal className="w-4 h-4 text-indigo-400" />
            Continuous Builder
          </button>
          <button
            onClick={() => setActiveTab('eval')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${activeTab === 'eval' ? 'text-white font-semibold' : ''
              }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            QA Eval Gate
          </button>
          <button
            onClick={() => setActiveTab('release')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${activeTab === 'release' ? 'text-white font-semibold' : ''
              }`}
          >
            <GitBranch className="w-4 h-4 text-amber-400" />
            Release Captain
          </button>
          <button
            onClick={() => setActiveTab('growth')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${activeTab === 'growth' ? 'text-white font-semibold' : ''
              }`}
          >
            <Rocket className="w-4 h-4 text-rose-400" />
            Growth Promoter
          </button>

          <button onClick={()=>setActiveTab('docs')} className="flex items-center gap-1 whitespace-nowrap hover:text-white">
            <BookOpen className="w-4 h-4"/> Docs Hub
          </button>
        </nav>
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="text-sm text-slate-300">{local?'Local · SQLite':'Hosted · Firestore'} · {userRole}</span>
          <button onClick={lock} className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg border border-slate-700">
            <LogOut className="w-4 h-4"/>{local?'Lock':'Sign out'}
          </button>
        </div>
      </header>

    </>
  );
};
