import React, { useState } from 'react';
import { ChangelogEntry, UserRole } from '../types';
import { GitBranch, Plus, Copy, Check, FileCode, Lock } from 'lucide-react';

interface ReleaseCaptainViewProps {
  changelog: ChangelogEntry[];
  onAddChangelog: (entry: ChangelogEntry) => void;
  userRole: UserRole;
}

export const ReleaseCaptainView: React.FC<ReleaseCaptainViewProps> = ({ changelog, onAddChangelog, userRole }) => {
  const [newVersion, setNewVersion] = useState('v1.5.0');
  const [newSummary, setNewSummary] = useState('');
  const [newType, setNewType] = useState<'MAJOR' | 'MINOR' | 'PATCH'>('MINOR');
  const [copiedCI, setCopiedCI] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('https://api.github.com/repos/aetherflow/ai-eval/check-runs');
  const [minPassRate, setMinPassRate] = useState(95);
  const [ciRunning, setCiRunning] = useState(false);
  const [ciResult, setCiResult] = useState<{ status: string; message: string; timestamp: string } | null>(null);

  const isAuthorized = userRole === 'admin' || userRole === 'engineer';

  const handleTriggerCiGate = async () => {
    setCiRunning(true);
    try {
      const res = await fetch('/api/demo/ci/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl, minPassRate, currentPassRate: 96.5 }),
      });
      const data = await res.json();
      if (data.success) {
        setCiResult({
          status: data.status,
          message: data.message,
          timestamp: data.timestamp,
        });
      }
    } catch (err) {
      console.error('CI Trigger failed:', err);
    } finally {
      setCiRunning(false);
    }
  };

  const handleCreateRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      alert('Authorization Error: Viewer role cannot publish releases.');
      return;
    }
    if (!newSummary.trim()) return;

    const entry: ChangelogEntry = {
      version: newVersion,
      date: new Date().toISOString().split('T')[0],
      type: newType,
      summary: newSummary,
      items: ['Demo draft only'],
    };

    onAddChangelog(entry);
    setNewSummary('');
    alert(`Saved ${newVersion} as a local demo draft.`);
  };

  const ciWorkflowYaml = `name: CI Eval Gate & Release

on:
  push:
    branches: [ main, "release/*" ]
  pull_request:
    branches: [ main ]

jobs:
  eval-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: latest
      - name: Install dependencies
        run: pnpm install
      - name: Lint and Typecheck
        run: pnpm lint
      - name: Run Smoke Evals
        env:
          GEMINI_API_KEY: \${{ secrets.GEMINI_API_KEY }}
        run: pnpm eval:smoke`;

  const handleCopyCI = () => {
    navigator.clipboard.writeText(ciWorkflowYaml);
    setCopiedCI(true);
  };
  React.useEffect(() => {
    if (!copiedCI) return;
    const timer = setTimeout(() => setCopiedCI(false), 2000);
    return () => clearTimeout(timer);
  },[copiedCI]);

  return (
    <div className="space-y-8 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-xs font-medium text-amber-400">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Release Captain & SemVer</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Semantic Releases & CI/CD Pipelines</h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Cut semantic releases, curate changelogs, tag commits, and verify GitHub Actions CI eval gates.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cut New Release Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6 relative">
          {!isAuthorized && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center p-6 text-center z-10 space-y-2">
              <Lock className="w-8 h-8 text-amber-400" />
              <p className="text-sm font-bold text-white">Viewer Access Restricted</p>
              <p className="text-xs text-slate-400">Upgrade to Engineer or Admin to cut release tags and publish changelogs.</p>
            </div>
          )}

          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-amber-400" />
            <span>Cut New Semantic Release</span>
          </h3>

          <form onSubmit={handleCreateRelease} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">SemVer Bump Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(['PATCH', 'MINOR', 'MAJOR'] as const).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => {
                      setNewType(t);
                      if (t === 'PATCH') setNewVersion('v1.4.3');
                      if (t === 'MINOR') setNewVersion('v1.5.0');
                      if (t === 'MAJOR') setNewVersion('v2.0.0');
                    }}
                    className={`py-2 text-xs font-bold rounded-lg border transition-colors ${
                      newType === t
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Target Version Tag</label>
              <input
                type="text"
                value={newVersion}
                onChange={(e) => setNewVersion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Release Summary</label>
              <textarea
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe key features, adapters, or bug fixes..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm rounded-xl transition-colors shadow-lg shadow-amber-600/20"
            >
              Save demo draft
            </button>
          </form>
        </div>

        {/* Right: Changelog & GitHub Actions Workflow */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-bold text-white">Changelog History</h3>
            <div className="space-y-4">
              {changelog.map((entry, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-500/20 text-amber-300">
                        {entry.version}
                      </span>
                      <span className="text-xs text-slate-400">{entry.date}</span>
                    </div>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300">
                      {entry.type}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-200">{entry.summary}</p>
                  <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                    {entry.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-indigo-400" />
                <span>Automated CI/CD Release Blocking Gates</span>
              </h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
                Preview only
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">GitHub Actions Webhook URL</label>
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Minimum Pass Rate Threshold: {minPassRate}%</label>
                <input
                  type="range"
                  min="80"
                  max="100"
                  value={minPassRate}
                  onChange={(e) => setMinPassRate(Number(e.target.value))}
                  className="w-full accent-indigo-500 mt-2"
                />
              </div>
            </div>

            <button
              onClick={handleTriggerCiGate}
              disabled={ciRunning}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-2 shadow-lg shadow-indigo-600/25"
            >
              <span>{ciRunning ? 'Evaluating Gate...' : 'Trigger CI/CD Gate Evaluation'}</span>
            </button>

            {ciResult && (
              <div className={`p-4 rounded-xl border text-xs font-mono space-y-1 ${
                ciResult.status === 'SUCCESS' ? 'bg-emerald-950/30 text-emerald-300 border-emerald-900/50' : 'bg-rose-950/30 text-rose-300 border-rose-900/50'
              }`}>
                <div className="flex items-center justify-between font-bold">
                  <span>STATUS: {ciResult.status}</span>
                  <span className="text-slate-400 text-[10px]">{ciResult.timestamp}</span>
                </div>
                <p>{ciResult.message}</p>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                <span>GitHub Actions CI Eval Gate Workflow</span>
              </h3>
              <button
                onClick={handleCopyCI}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition-colors flex items-center gap-1.5"
              >
                {copiedCI ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCI ? 'Copied Workflow' : 'Copy Workflow'}</span>
              </button>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 overflow-x-auto">
              {ciWorkflowYaml}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
