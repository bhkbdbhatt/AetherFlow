/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ActiveTab, ChangelogEntry, UserRole } from './types';
import { INITIAL_TEST_CASES, INITIAL_SKILLS, INITIAL_CHANGELOG, INITIAL_PROMO_KIT } from './data/initialData';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { BuilderSandboxView } from './components/BuilderSandboxView';
import { EvalGateView } from './components/EvalGateView';
import { ReleaseCaptainView } from './components/ReleaseCaptainView';
import { GrowthPromoterView } from './components/GrowthPromoterView';
import { DocsHubView } from './components/DocsHubView';
import { NoCodeCreatorView } from './components/NoCodeCreatorView';
import { Q1RoadmapView } from './components/Q1RoadmapView';
import { OnboardingModal } from './components/OnboardingModal';
import { auth } from './lib/firebase';
import { onIdTokenChanged } from 'firebase/auth';
import { ProductionView } from './components/ProductionView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('viewer');
  const [uid,setUid] = useState('');
  const [appMode, setAppMode] = useState<'demo' | 'production'>(() => {
    return (localStorage.getItem('aetherflow_app_mode') as 'demo' | 'production') || 'demo';
  });
  const live = appMode === 'production';
  const testCases = INITIAL_TEST_CASES;
  const skills = INITIAL_SKILLS;
  const [changelog, setChangelog] = useState<ChangelogEntry[]>(INITIAL_CHANGELOG);
  const [promoKit] = useState(INITIAL_PROMO_KIT);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  useEffect(() => {
    const onboarded = localStorage.getItem('aetherflow_onboarded');
    if (!onboarded) {
      setIsOnboardingOpen(true);
    }

    let generation = 0;
    const unsubscribe = onIdTokenChanged(auth,async user => {
      const current = ++generation;
      setUid(user?.uid ?? '');
      setUserRole('viewer');
      if (!user) return;
      const result = await user.getIdTokenResult().catch(() => null);
      const role = result?.claims.role;
      if (generation === current && (role==='admin' || role==='engineer')) setUserRole(role);
    });
    return () => {
      generation++;
      unsubscribe();
    };
  }, []);

  const handleCompleteOnboarding = (persona: string) => {
    localStorage.setItem('aetherflow_onboarded', 'true');
    localStorage.setItem('aetherflow_persona', persona);
    setIsOnboardingOpen(false);
    if (persona === 'nocode') {
      setActiveTab('nocode');
    } else if (persona === 'qa') {
      setActiveTab('eval');
    } else if (persona === 'release') {
      setActiveTab('release');
    } else {
      setActiveTab('builder');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} userRole={userRole} appMode={appMode} setAppMode={setAppMode} />

      <main key={`${appMode}:${uid}`} className="flex-1 pb-16">
        {!live && <p className="text-center text-amber-300 text-sm py-2">Demo · Simulated results and local drafts only</p>}
        {live && !uid && <p role="status" className="text-center p-6">Sign in with a provisioned account to use production features.</p>}
        {live && uid && (activeTab==='dashboard' || activeTab==='eval' || activeTab==='release' || activeTab==='growth') &&
          <ProductionView key={activeTab} tab={activeTab} role={userRole} />}
        {!live && activeTab === 'dashboard' && (
          <DashboardView setActiveTab={setActiveTab} testCases={testCases} changelog={changelog} skills={skills} />
        )}
        {activeTab === 'nocode' && <NoCodeCreatorView live={live} />}
        {activeTab === 'builder' && <BuilderSandboxView skills={skills} live={live} />}
        {!live && activeTab === 'eval' && <EvalGateView testCases={testCases} userRole={userRole} />}
        {!live && activeTab === 'release' && (
          <ReleaseCaptainView changelog={changelog} onAddChangelog={entry => setChangelog(prev=>[entry,...prev])} userRole="engineer" />
        )}
        {!live && activeTab === 'growth' && <GrowthPromoterView promoKit={promoKit} />}
        {activeTab === 'docs' && <DocsHubView />}
        {activeTab === 'roadmap' && <Q1RoadmapView />}
      </main>

      <OnboardingModal isOpen={isOnboardingOpen} onComplete={handleCompleteOnboarding} />
    </div>
  );
}
