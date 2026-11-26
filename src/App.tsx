/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ActiveTab, ChangelogEntry } from './types';
import { INITIAL_TEST_CASES, INITIAL_SKILLS, INITIAL_CHANGELOG, INITIAL_PROMO_KIT } from './data/initialData';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { BuilderSandboxView } from './components/BuilderSandboxView';
import { EvalGateView } from './components/EvalGateView';
import { ReleaseCaptainView } from './components/ReleaseCaptainView';
import { GrowthPromoterView } from './components/GrowthPromoterView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [testCases] = useState(INITIAL_TEST_CASES);
  const [skills] = useState(INITIAL_SKILLS);
  const [changelog, setChangelog] = useState<ChangelogEntry[]>(INITIAL_CHANGELOG);
  const [promoKit] = useState(INITIAL_PROMO_KIT);

  const handleAddChangelog = (entry: ChangelogEntry) => {
    setChangelog((prev) => [entry, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 pb-16">
        {activeTab === 'dashboard' && (
          <DashboardView setActiveTab={setActiveTab} testCases={testCases} changelog={changelog} skills={skills} />
        )}
        {activeTab === 'builder' && <BuilderSandboxView skills={skills} />}
        {activeTab === 'eval' && <EvalGateView testCases={testCases} />}
        {activeTab === 'release' && (
          <ReleaseCaptainView changelog={changelog} onAddChangelog={handleAddChangelog} />
        )}
        {activeTab === 'growth' && <GrowthPromoterView promoKit={promoKit} />}
      </main>
    </div>
  );
}
