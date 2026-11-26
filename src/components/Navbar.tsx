import React from 'react';
import { ActiveTab } from '../types';
import { Cpu, Terminal, ShieldCheck, GitBranch, Rocket } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-4 bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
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
      <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-400">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`transition-colors whitespace-nowrap shrink-0 hover:text-white ${
            activeTab === 'dashboard' ? 'text-white font-semibold' : ''
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('builder')}
          className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${
            activeTab === 'builder' ? 'text-white font-semibold' : ''
          }`}
        >
          <Terminal className="w-4 h-4 text-indigo-400" />
          Continuous Builder
        </button>
        <button
          onClick={() => setActiveTab('eval')}
          className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${
            activeTab === 'eval' ? 'text-white font-semibold' : ''
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          QA Eval Gate
        </button>
        <button
          onClick={() => setActiveTab('release')}
          className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${
            activeTab === 'release' ? 'text-white font-semibold' : ''
          }`}
        >
          <GitBranch className="w-4 h-4 text-amber-400" />
          Release Captain
        </button>
        <button
          onClick={() => setActiveTab('growth')}
          className={`transition-colors whitespace-nowrap shrink-0 hover:text-white flex items-center gap-1.5 ${
            activeTab === 'growth' ? 'text-white font-semibold' : ''
          }`}
        >
          <Rocket className="w-4 h-4 text-rose-400" />
          Growth Promoter
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs text-slate-400 hidden sm:inline">v1.4.2-stable</span>
        <button
          onClick={() => setActiveTab('eval')}
          className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors shadow-sm whitespace-nowrap shrink-0"
        >
          Run Eval Suite
        </button>
      </div>
    </header>
  );
};
