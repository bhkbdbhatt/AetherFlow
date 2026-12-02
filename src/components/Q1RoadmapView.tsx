import React, { useState } from 'react';
import { CustomRubric, AuditLogEntry, RegionBenchmark } from '../types';
import { Compass, Shield, Globe, Plus, CheckCircle2, Cpu, Activity, Lock } from 'lucide-react';

export const Q1RoadmapView: React.FC = () => {
  const [rubrics, setRubrics] = useState<CustomRubric[]>([
    { id: '1', name: 'Tone & Brand Empathy', criteria: 'Checks if assistant maintains warm, empathetic tone matching enterprise brand voice.', weight: 0.3, passingThreshold: 4 },
    { id: '2', name: 'Factual Grounding & RAG Precision', criteria: 'Verifies zero hallucination against attached document context chunks.', weight: 0.4, passingThreshold: 5 },
    { id: '3', name: 'Guardrail & Safety Compliance', criteria: 'Detects unauthorized PII extraction or jailbreak susceptibility.', weight: 0.3, passingThreshold: 5 },
  ]);

  const [newRubricName, setNewRubricName] = useState('');
  const [newRubricCriteria, setNewRubricCriteria] = useState('');

  const [auditLogs] = useState<AuditLogEntry[]>([
    { id: 'log_101', timestamp: '2026-12-02 06:14:22', userEmail: 'admin@aetherflow.ai', action: 'DEPLOY_RELEASE', resource: 'release/v1.5.0', status: 'SUCCESS' },
    { id: 'log_102', timestamp: '2026-12-02 05:42:10', userEmail: 'engineer@aetherflow.ai', action: 'RUN_FUZZ_ATTACK', resource: 'agent_fuzz_session_492', status: 'SUCCESS' },
    { id: 'log_103', timestamp: '2026-12-02 04:12:05', userEmail: 'qa@aetherflow.ai', action: 'UPDATE_EVAL_GATE', resource: 'test_suite_rag_grounding', status: 'SUCCESS' },
    { id: 'log_104', timestamp: '2026-12-01 22:15:30', userEmail: 'external_bot@ci.system', action: 'TRIGGER_CI_CHECK', resource: 'PR #108 (Blocked)', status: 'BLOCKED' },
  ]);

  const [regions, setRegions] = useState<RegionBenchmark[]>([
    { region: 'US-East (N. Virginia)', latencyMs: 124, tokenThroughput: 84.5, uptime: 99.99, status: 'Optimal' },
    { region: 'EU-Central (Frankfurt)', latencyMs: 142, tokenThroughput: 79.2, uptime: 99.95, status: 'Optimal' },
    { region: 'Asia-East (Tokyo)', latencyMs: 198, tokenThroughput: 68.4, uptime: 99.85, status: 'Nominal' },
    { region: 'LatAm-South (São Paulo)', latencyMs: 215, tokenThroughput: 62.1, uptime: 99.70, status: 'Degraded' },
  ]);

  const handleAddRubric = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRubricName.trim() || !newRubricCriteria.trim()) return;

    const newRubric: CustomRubric = {
      id: 'rubric_' + Date.now(),
      name: newRubricName.trim(),
      criteria: newRubricCriteria.trim(),
      weight: 0.25,
      passingThreshold: 4,
    };

    setRubrics((prev) => [...prev, newRubric]);
    setNewRubricName('');
    setNewRubricCriteria('');
  };

  return (
    <div className="space-y-10 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-xs font-medium text-cyan-400">
            <Compass className="w-3.5 h-3.5" />
            <span>Q1 2027 Roadmap Execution</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Advanced Rubrics, RBAC Audits & Latency Profiling</h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Active execution of the Q1 2027 short-term roadmap with custom LLM-as-a-judge rubrics, immutable RBAC audit logs, and global multi-region latency benchmarking.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Custom Rubric Builder */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <span>1. Custom Rubric Builder</span>
            </h3>
            <p className="text-xs text-slate-400">Author LLM-as-a-judge evaluation criteria & weights.</p>
          </div>

          <form onSubmit={handleAddRubric} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Rubric Title</label>
              <input
                type="text"
                value={newRubricName}
                onChange={(e) => setNewRubricName(e.target.value)}
                placeholder="e.g., Tone & Clarity"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Grading Criteria Definition</label>
              <textarea
                value={newRubricCriteria}
                onChange={(e) => setNewRubricCriteria(e.target.value)}
                placeholder="Describe what the judge LLM evaluates..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Rubric</span>
            </button>
          </form>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Active Rubrics ({rubrics.length})</h4>
            <div className="space-y-2">
              {rubrics.map((r) => (
                <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">{r.name}</span>
                    <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">Weight: {r.weight * 100}%</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{r.criteria}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Columns: RBAC Audit Trails & Multi-Region Benchmarking */}
        <div className="lg:col-span-2 space-y-8">
          {/* Multi-Region Latency Benchmarking */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-400" />
                <span>2. Multi-Region Latency & Throughput Profiling</span>
              </h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>Live Edge Nodes</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {regions.map((reg, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{reg.region}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      reg.status === 'Optimal' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {reg.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px]">Latency</span>
                      <div className="text-sm font-bold text-cyan-400 font-mono mt-0.5">{reg.latencyMs}ms</div>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px]">Speed</span>
                      <div className="text-sm font-bold text-indigo-400 font-mono mt-0.5">{reg.tokenThroughput}t/s</div>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px]">Uptime</span>
                      <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">{reg.uptime}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advanced RBAC & Audit Trails */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" />
                <span>3. Advanced RBAC & Immutable Audit Trails</span>
              </h3>
              <span className="text-xs font-mono text-slate-400">SOC2 Type II Compliant</span>
            </div>

            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div key={log.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-indigo-400 font-bold">{log.action}</span>
                      <span className="text-xs text-slate-300 font-mono">{log.resource}</span>
                    </div>
                    <p className="text-xs text-slate-400">User: <strong className="text-slate-200">{log.userEmail}</strong> at {log.timestamp}</p>
                  </div>

                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 self-start sm:self-auto ${
                    log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {log.status === 'SUCCESS' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>{log.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
