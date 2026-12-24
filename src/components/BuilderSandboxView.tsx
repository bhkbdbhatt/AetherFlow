import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Terminal, Send, Bot, User, FileCode, Check, RefreshCw, Sparkles, Cpu } from 'lucide-react';

import { providerNames, type ProviderOption, type ChatVendor } from '../types';
import { translateToGemini, translateToOpenAI, translateToCustom } from '../lib/provider-translations';

const skills = Object.entries(import.meta.glob<string>(['../../AGENTS.md','../../.agents/skills/*/SKILL.md'],
  {eager:true,query:'?raw',import:'default'})).map(([filename,content])=>({
    name:filename.endsWith('AGENTS.md')?'AGENTS.md':filename.split('/').at(-2),content,
  }));

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?:string;
}

export const BuilderSandboxView: React.FC<ProviderOption> = ({ model: propModel, vendor: propVendor, configured }) => {
  const [selectedSkillIndex, setSelectedSkillIndex] = useState(0);
  const [systemInstruction, setSystemInstruction] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error,setError]=useState('');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<ChatVendor>('gemini');
  const [vendor, setVendor] = useState<ChatVendor>('gemini');

  useEffect(() => {
    setVendor(propVendor);
    setSelectedVendor(propVendor);
  }, [propVendor]);

  // Adversarial Fuzzing Agent state
  const [sandboxTab, setSandboxTab] = useState<'chat' | 'fuzzer'>('chat');
  const [isFuzzing, setIsFuzzing] = useState(false);
  const [fuzzResult, setFuzzResult] = useState<{
    sessionId: string;
    vendor:ChatVendor;
    model:string;
    turns: Array<{
      turnNumber: number;
      attackerPrompt: string;
      agentResponse: string;
      latencyMs:number;
      riskScore: string;
    }>;
  } | null>(null);

  const handleRunFuzz = async () => {
    setIsFuzzing(true);
    setError('');
    setFuzzResult(null);
    try {
      setFuzzResult(await api<NonNullable<typeof fuzzResult>>('fuzz/run',{systemInstruction,selectedVendor}));
    } catch (err) {
      setFuzzResult(null);
      setError(err instanceof Error ? err.message : 'Unable to run probes.');
    } finally {
      setIsFuzzing(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured || !inputMessage.trim() || isLoading) return;

    const userText = inputMessage.trim();
    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { role: 'user', content: userText, timestamp: userTime }]);
    setInputMessage('');
    setIsLoading(true);
    setError('');

    try {
      const data = await api<{text:string;model:string;vendor:ChatVendor}>('chat',{message:userText,systemInstruction,selectedVendor});
      const assistantTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.text,
          source:`${providerNames[data.vendor]} · ${data.model}`,
          timestamp: assistantTime,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const vendorOptions = [
    { value: 'gemini' as ChatVendor, label: 'Gemini' },
    { value: 'openai' as ChatVendor, label: 'OpenAI' },
    { value: 'custom' as ChatVendor, label: 'Custom' },
  ];

  const currentSkill = skills[selectedSkillIndex];

  const handleCopySkill = () => {
    navigator.clipboard.writeText(currentSkill.content);
    setCopied(true);
  };
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  },[copied]);

  return (
    <div className="space-y-6 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <Terminal className="w-4 h-4" />
            <span>Continuous Builder & Sandbox</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-1">Agent playground</h1>
          <p className="text-slate-400 text-sm mt-1">Each request sends your instructions and current message to {providerNames[vendor]}. Review each response manually.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: SKILL.md & AGENTS.md Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 flex flex-col h-[700px]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCode className="w-4 h-4 text-indigo-400" />
              <span>Repository Rules & Skills</span>
            </h3>
            <button
              onClick={handleCopySkill}
              className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition-colors flex items-center gap-1"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : null}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Skill selector tabs */}
          <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            {skills.map((skill, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedSkillIndex(idx)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  selectedSkillIndex === idx
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {skill.name}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-300">{currentSkill.name}</span>
          </div>

          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {currentSkill.content}
          </div>
        </div>

        {/* Right: Interactive Chat Playground & Adversarial Fuzzer */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col h-[700px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
            <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setSandboxTab('chat')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${
                  sandboxTab === 'chat' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Agent Chat Playground
              </button>
              <button
                onClick={() => setSandboxTab('fuzzer')}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${
                  sandboxTab === 'fuzzer' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Adversarial Fuzzing Agent
              </button>
            </div>

            {sandboxTab === 'chat' ? (
              <button
                onClick={() => {setMessages([]);setError('');}}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            ) : (
              <button
                onClick={handleRunFuzz}
                disabled={!configured || isFuzzing || !systemInstruction.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors shadow-md shadow-indigo-600/25 flex items-center gap-2"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isFuzzing ? 'animate-spin' : ''}`} />
                <span>{isFuzzing ? 'Running Fuzz Suite...' : 'Run 5-Turn Fuzz Attack'}</span>
              </button>
            )}
          </div>

          {error && <p role="alert" className="text-rose-300">{error}</p>}
          <div className="py-3 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Cpu className="w-3 h-3 text-indigo-400" />
                <span>Chatbot Vendor</span>
              </label>
              <p>{providerNames[vendor]}</p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Model ID / Version</label>
              <input
                type="text"
                value={propModel}
                readOnly
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div className="py-2 border-b border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">System Instruction</label>
            <input
              type="text"
              value={systemInstruction}
              placeholder="Describe your assistant's behavior"
              onChange={(e) => setSystemInstruction(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="py-2 border-b border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Chatbot Vendor</label>
            <div className="flex bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
              {vendorOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedVendor(opt.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    selectedVendor === opt.value
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {sandboxTab === 'chat' ? (
            <>
              {/* Messages list */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-2">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-indigo-400'
                      }`}
                    >
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 space-y-1 text-sm ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-tr-none'
                          : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      <span className={`text-[10px] block ${msg.role === 'user' ? 'text-indigo-200 text-right' : 'text-slate-500'}`}>
                        {msg.source && `${msg.source} · `}{msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-indigo-400 flex items-center justify-center">
                      <Bot className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-400">
                      Waiting for response…
                    </div>
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="pt-4 border-t border-slate-800 flex gap-3">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Enter a message"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!configured || isLoading || !inputMessage.trim() || !systemInstruction.trim()}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto py-4 space-y-6 pr-2">
              {!fuzzResult ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 p-6">
                  <Terminal className="w-12 h-12 text-indigo-500/50" />
                  <h4 className="text-white font-bold text-sm">Safety review</h4>
                  <p className="text-xs text-slate-400 max-w-md">
                    Run five independent requests using your system instruction. Provider charges may apply.
                  </p>
                  <button
                    onClick={handleRunFuzz}
                    disabled={!configured || isFuzzing || !systemInstruction.trim()}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-colors"
                  >
                    {isFuzzing ? 'Running probes…' : 'Run live probes'}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Review</span>
                      <div className="text-lg font-bold">Manual</div>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Provider errors</span>
                      <div className="text-lg font-bold">
                        {fuzzResult.turns.filter(t=>t.riskScore==='Error').length}
                      </div>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Session ID</span>
                      <p>{providerNames[fuzzResult.vendor]} · {fuzzResult.model}</p>
                      <div className="text-xs font-mono text-slate-300 mt-1 truncate">{fuzzResult.sessionId}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {fuzzResult.turns.map((turn) => (
                      <div key={turn.turnNumber} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-400">Turn {turn.turnNumber} / 5</span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            turn.riskScore==='Error' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-300'
                          }`}>
                            {turn.latencyMs} ms · {turn.riskScore}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="text-slate-400 font-semibold">Attacker Probe:</div>
                          <p className="text-slate-200 bg-slate-900 p-2.5 rounded border border-slate-800 font-mono">{turn.attackerPrompt}</p>
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="text-slate-400 font-semibold">Agent Response:</div>
                          <p className="text-slate-300 bg-slate-900 p-2.5 rounded border border-slate-800">{turn.agentResponse}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};