import React, { useState } from 'react';
import { Sparkles, Bot, Send, CheckCircle2, MessageSquare, Briefcase, FileText, Headphones } from 'lucide-react';

export const NoCodeCreatorView: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<'support' | 'legal' | 'lead' | 'content'>('support');
  const [customPrompt, setCustomPrompt] = useState(
    'You are a friendly customer success specialist for an enterprise SaaS platform. Help users solve technical integration questions politely and concisely.'
  );
  const [testInput, setTestInput] = useState('How do I configure my webhook endpoints?');
  const [outputResult, setOutputResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const templates = [
    {
      id: 'support',
      title: 'Customer Support Bot',
      icon: Headphones,
      prompt: 'You are an empathetic and precise customer support specialist for an enterprise cloud service. Provide clear troubleshooting steps.',
      sampleInput: 'My SSL certificate expired. How do I renew it?',
    },
    {
      id: 'legal',
      title: 'Legal Clause Summarizer',
      icon: FileText,
      prompt: 'You are a corporate legal assistant. Summarize complex vendor contracts into 3 bullet points highlighting liability and indemnification risks.',
      sampleInput: 'Vendor shall indemnify customer against all third-party IP infringement claims up to the total contract value.',
    },
    {
      id: 'lead',
      title: 'Sales Lead Qualifier',
      icon: Briefcase,
      prompt: 'You are an SDR manager. Analyze inbound prospect messages and score them from 1-10 on budget, authority, need, and timeline.',
      sampleInput: 'We are looking to migrate 500 seats of our AI support pipeline next quarter. Budget is pre-approved.',
    },
    {
      id: 'content',
      title: 'Marketing Copywriter',
      icon: MessageSquare,
      prompt: 'You are a senior B2B SaaS copywriter. Convert technical product feature updates into engaging LinkedIn launch announcements.',
      sampleInput: 'We just shipped automated CI/CD eval gating and Braintrust evaluation scoring for LLMs.',
    },
  ];

  const handleRunNoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testInput.trim() || isLoading) return;

    setIsLoading(true);
    setOutputResult(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: testInput,
          systemInstruction: customPrompt,
          vendor: 'gemini',
          model: 'gemini-4-hydrogen',
        }),
      });
      const data = await res.json();
      setOutputResult(data.text || data.error || 'No response generated.');
    } catch (err: any) {
      setOutputResult(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-xs font-medium text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>No-Code Business Studio</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Build & Test AI Assistants Without Code</h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Choose a professional business template, customize your assistant behavior in plain English, and test responses instantly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Template Selector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>1. Select Business Template</span>
          </h3>

          <div className="space-y-3">
            {templates.map((tpl) => {
              const Icon = tpl.icon;
              const isSelected = selectedTemplate === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => {
                    setSelectedTemplate(tpl.id as any);
                    setCustomPrompt(tpl.prompt);
                    setTestInput(tpl.sampleInput);
                    setOutputResult(null);
                  }}
                  className={`cursor-pointer border rounded-xl p-4 transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/50 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-amber-400'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{tpl.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tpl.prompt}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: No-Code Builder & Tester */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-400" />
              <span>2. Customize & Test Your AI Assistant</span>
            </h3>
            <p className="text-xs text-slate-400">Modify the instructions in plain English and test how your assistant replies.</p>
          </div>

          <form onSubmit={handleRunNoCode} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Assistant Instructions (Plain English)</label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                placeholder="Describe how your assistant should behave..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Test Input Message</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  placeholder="Type a test question or scenario..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={isLoading || !testInput.trim()}
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-colors shadow-lg shadow-amber-600/20 flex items-center gap-2 shrink-0"
                >
                  <Send className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>{isLoading ? 'Testing...' : 'Test Assistant'}</span>
                </button>
              </div>
            </div>
          </form>

          {outputResult && (
            <div className="space-y-2 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Assistant Response</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Powered by Gemini 4</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                {outputResult}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
