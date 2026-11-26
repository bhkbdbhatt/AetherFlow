import React, { useState } from 'react';
import { AgentSkill } from '../types';
import { Terminal, Send, Bot, User, FileCode, Check, RefreshCw, Sparkles } from 'lucide-react';

interface BuilderSandboxViewProps {
  skills: AgentSkill[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const BuilderSandboxView: React.FC<BuilderSandboxViewProps> = ({ skills }) => {
  const [selectedSkillIndex, setSelectedSkillIndex] = useState(0);
  const [systemInstruction, setSystemInstruction] = useState(
    'You are AetherFlow AI, an expert conversational assistant and software engineering copilot.'
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'AetherFlow AI continuous builder ready. Type a prompt or select a test case to evaluate agent behavior.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userText = inputMessage.trim();
    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { role: 'user', content: userText, timestamp: userTime }]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, systemInstruction }),
      });
      const data = await res.json();
      const assistantTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.text || data.error || 'No response returned from agent.',
          timestamp: assistantTime,
        },
      ]);
    } catch (err: any) {
      const assistantTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Error communicating with server: ${err.message}`,
          timestamp: assistantTime,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const currentSkill = skills[selectedSkillIndex];

  const handleCopySkill = () => {
    navigator.clipboard.writeText(currentSkill.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <Terminal className="w-4 h-4" />
            <span>Continuous Builder & Sandbox</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-1">Agent Playground & Rule Inspector</h1>
          <p className="text-slate-400 text-sm mt-1">Test live Gemini 4 agent responses and inspect always-on repository guardrails.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: SKILL.md & AGENTS.md Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 flex flex-col h-[650px]">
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
                {skill.filename.split('/').pop()}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-300">{currentSkill.name}</span>
            <p className="text-xs text-slate-400">{currentSkill.description}</p>
          </div>

          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
            {currentSkill.content}
          </div>
        </div>

        {/* Right: Interactive Chat Playground */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col h-[650px]">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Gemini 4 Hydrogen Agent Sandbox</h3>
              </div>
              <p className="text-xs text-slate-400">Connected to secure server-side proxy (`/api/chat`)</p>
            </div>
            <button
              onClick={() => setMessages([{ role: 'assistant', content: 'Sandbox reset. Ready for prompt testing.', timestamp: new Date().toLocaleTimeString() }])}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          {/* System Instruction Box */}
          <div className="py-3 border-b border-slate-800 space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">System Instruction</label>
            <input
              type="text"
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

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
                    {msg.timestamp}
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
                  Gemini 4 Hydrogen is thinking...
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
              placeholder="Test prompt or red-team query..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
