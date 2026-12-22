import React, { useState } from 'react';
import { Sparkles, ShieldCheck, GitBranch, Terminal, ArrowRight, CheckCircle2 } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (persona: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete }) => {
  const [selectedPersona, setSelectedPersona] = useState<string>('nocode');

  if (!isOpen) return null;

  const personas = [
    {
      id: 'nocode',
      title: 'No-Code Business Creator',
      icon: Sparkles,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      description: 'Ideal for business users, marketers, and support leads. Build and test AI assistants using natural language templates with zero code required.',
    },
    {
      id: 'qa',
      title: 'Product & QA Manager',
      icon: ShieldCheck,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      description: 'Run evaluation suites, measure RAG grounding, hallucination rates, and grading rubrics across multi-vendor LLMs.',
    },
    {
      id: 'release',
      title: 'Release Captain & DevOps',
      icon: GitBranch,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
      description: 'Manage semantic versioning, cut release tags, and configure automated GitHub Actions CI blocking gates.',
    },
    {
      id: 'engineer',
      title: 'AI Engineer & Builder',
      icon: Terminal,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      description: 'Access the multi-vendor prompt sandbox, inspect agent skills, and run adversarial multi-turn conversation fuzzing tests.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-full overflow-y-auto p-8 shadow-2xl space-y-6">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-medium text-indigo-400 mx-auto">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome to AetherFlow AI</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Choose Your Workspace Mode</h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            Select your professional role to personalize your experience and access tailored AI tools instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {personas.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPersona === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`cursor-pointer border rounded-xl p-5 space-y-3 transition-all ${
                  isSelected
                    ? 'bg-slate-800/80 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${p.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-indigo-400" />}
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-sm">{p.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => onComplete(selectedPersona)}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition-colors shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
        >
          <span>Get Started with AetherFlow</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
