/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ActiveTab, ChangelogEntry, TestCase, AgentSkill, UserRole } from './types';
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
import { db } from './lib/firebase';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { testAutomationService } from './services/TestAutomationService';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('engineer');
  const [appMode, setAppMode] = useState<'demo' | 'production'>(() => {
    return (localStorage.getItem('aetherflow_app_mode') as 'demo' | 'production') || 'demo';
  });
  const [testCases, setTestCases] = useState<TestCase[]>(INITIAL_TEST_CASES);
  const [skills, setSkills] = useState<AgentSkill[]>(INITIAL_SKILLS);
  const [changelog, setChangelog] = useState<ChangelogEntry[]>(INITIAL_CHANGELOG);
  const [promoKit] = useState(INITIAL_PROMO_KIT);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Fetch or seed Firestore data on mount & check onboarding tour
  useEffect(() => {
    const onboarded = localStorage.getItem('aetherflow_onboarded');
    if (!onboarded) {
      setIsOnboardingOpen(true);
    }

    if (appMode === 'demo') {
      setTestCases(INITIAL_TEST_CASES);
      setSkills(INITIAL_SKILLS);
      setChangelog(INITIAL_CHANGELOG);
      setIsInitializing(false);
      return;
    }

    const loadFirestoreData = async () => {
      setIsInitializing(true);
      try {
        const tcSnapshot = await getDocs(collection(db, 'testCases'));
        if (tcSnapshot.empty) {
          for (const tc of INITIAL_TEST_CASES) {
            await setDoc(doc(db, 'testCases', tc.id), tc);
          }
        } else {
          setTestCases(tcSnapshot.docs.map(d => d.data() as TestCase));
        }

        const skillsSnapshot = await getDocs(collection(db, 'skills'));
        if (skillsSnapshot.empty) {
          for (const s of INITIAL_SKILLS) {
            await setDoc(doc(db, 'skills', s.filename.replace(/[\/\.]/g, '_')), s);
          }
        } else {
          setSkills(skillsSnapshot.docs.map(d => d.data() as AgentSkill));
        }

        const changelogSnapshot = await getDocs(collection(db, 'changelogEntries'));
        if (changelogSnapshot.empty) {
          for (const entry of INITIAL_CHANGELOG) {
            await setDoc(doc(db, 'changelogEntries', entry.version.replace(/[\/\.]/g, '_')), entry);
          }
        } else {
          setChangelog(changelogSnapshot.docs.map(d => d.data() as ChangelogEntry));
        }
      } catch (err) {
        console.error('Error synchronizing with Firestore:', err);
      } finally {
        setIsInitializing(false);
      }
    };

    loadFirestoreData();

    // Start background test automation service
    testAutomationService.start();
    return () => {
      testAutomationService.stop();
    };
  }, [appMode]);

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

  const handleAddChangelog = async (entry: ChangelogEntry) => {
    if (userRole === 'viewer') {
      alert('Authorization Error: Viewer role cannot cut semantic releases.');
      return;
    }
    try {
      await setDoc(doc(db, 'changelogEntries', entry.version.replace(/[\/\.]/g, '_')), entry);
      setChangelog((prev) => [entry, ...prev]);
    } catch (err) {
      console.error('Failed to save changelog to Firestore:', err);
      setChangelog((prev) => [entry, ...prev]);
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Synchronizing Firestore state & guardrails...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} userRole={userRole} setUserRole={setUserRole} appMode={appMode} setAppMode={setAppMode} />

      <main className="flex-1 pb-16">
        {activeTab === 'dashboard' && (
          <DashboardView setActiveTab={setActiveTab} testCases={testCases} changelog={changelog} skills={skills} />
        )}
        {activeTab === 'nocode' && <NoCodeCreatorView />}
        {activeTab === 'builder' && <BuilderSandboxView skills={skills} />}
        {activeTab === 'eval' && <EvalGateView testCases={testCases} userRole={userRole} />}
        {activeTab === 'release' && (
          <ReleaseCaptainView changelog={changelog} onAddChangelog={handleAddChangelog} userRole={userRole} />
        )}
        {activeTab === 'growth' && <GrowthPromoterView promoKit={promoKit} />}
        {activeTab === 'docs' && <DocsHubView />}
        {activeTab === 'roadmap' && <Q1RoadmapView />}
      </main>

      <OnboardingModal isOpen={isOnboardingOpen} onComplete={handleCompleteOnboarding} />
    </div>
  );
}
