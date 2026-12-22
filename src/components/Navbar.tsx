import React, { useState, useEffect } from 'react';
import { ActiveTab, UserRole } from '../types';
import { Cpu, Terminal, ShieldCheck, GitBranch, Rocket, BookOpen, LogIn, LogOut, Shield, User as UserIcon, Sparkles, Compass } from 'lucide-react';
import { auth, signOut, onAuthStateChanged, User } from '../lib/firebase';
import { LoginModal } from './LoginModal';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  userRole: UserRole;
  appMode: 'demo' | 'production';
  setAppMode: (mode: 'demo' | 'production') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, userRole, appMode, setAppMode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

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

        </nav>

        {/* Zone 3: Mode Toggle & Auth */}
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            onClick={() => {
              const nextMode = appMode === 'demo' ? 'production' : 'demo';
              setAppMode(nextMode);
              localStorage.setItem('aetherflow_app_mode', nextMode);
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors flex items-center gap-1.5 ${appMode === 'production'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
              }`}
            title="Toggle between Offline Demo Mode (JSON fixtures) and Live Production Mode (Firestore DB)"
          >
            <span className={`w-2 h-2 rounded-full ${appMode === 'production' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <span>{appMode === 'production' ? 'Production Mode' : 'Demo Mode'}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-7 h-7 rounded-full" />
              ) : (
                <UserIcon className="w-4 h-4 text-indigo-400" />
              )}
              <div className="text-xs hidden sm:block">
                <p className="font-bold text-white leading-tight">{user.displayName || user.email?.split('@')[0] || 'User'}</p>
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span className="text-[10px] text-amber-300 uppercase font-semibold">{userRole}</span>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="ml-2 p-1 text-slate-400 hover:text-white bg-slate-900 rounded-md border border-slate-800 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-sm flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / SSO</span>
            </button>
          )}
        </div>
      </header>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </>
  );
};
