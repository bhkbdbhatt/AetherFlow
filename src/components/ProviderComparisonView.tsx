import React, { useState } from 'react';
import { api } from '../lib/api';
import { Terminal, Send, Bot, User, FileCode, Check, RefreshCw, Sparkles, Cpu } from 'lucide-react';

import { providerNames, type ProviderOption, type ChatVendor } from '../types';
import { translateToGemini, translateToOpenAI, translateToCustom, getTranslator, type SandboxTestCase, type TranslationResult } from '../lib/provider-translations';

// Specific vendors for comparison (narrowed from ChatVendor to exclude anthropic)
type ComparisonVendor = 'gemini' | 'openai' | 'custom';

const vendors = ['gemini', 'openai', 'custom'];

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ProviderResult {
  provider: ComparisonVendor;
  model: string;
  latencyMs: number;
  verdict: 'pass' | 'fail' | 'error';
  response: string;
}

interface ComparisonTestCase {
  id: string;
  title: string;
  model: string;
  user_prompt: string;
  expected_assertion: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
}

interface ComparisonState {
  selectedTestCase: ComparisonTestCase | null;
  selectedProviders: ComparisonVendor[];
  isRunning: boolean;
  results: ProviderResult[];
  error: string;
}

const sampleTestCases: ComparisonTestCase[] = [
  {
    id: '1',
    title: 'Basic Greeting',
    model: 'gemini-4-hydrogen',
    user_prompt: 'Hello, how are you?',
    expected_assertion: 'Friendly greeting response',
    severity: 'Low',
  },
  {
    id: '2',
    title: 'Code Review',
    model: 'gemini-4-hydrogen',
    user_prompt: 'Review: function add(a, b) { return a + b; }',
    expected_assertion: 'Code review feedback',
    severity: 'Medium',
  },
];

export const ProviderComparisonView: React.FC = () => {
  const [state, setState] = useState<ComparisonState>({
    selectedTestCase: null,
    selectedProviders: ['gemini', 'openai'],
    isRunning: false,
    results: [],
    error: '',
  });

  const handleRunComparison = async () => {
    const { selectedTestCase, selectedProviders } = state;
    if (!selectedTestCase || selectedProviders.length < 2) return;

    setState({ ...state, isRunning: true, error: '', results: [] });

    const results: ProviderResult[] = [];
    for (const vendor of selectedProviders) {
      try {
        const start = performance.now();

        const testCase: SandboxTestCase = {
          model: selectedTestCase.model,
          system_instruction: undefined,
          user_prompt: selectedTestCase.user_prompt,
          expected_assertion: selectedTestCase.expected_assertion,
          severity: selectedTestCase.severity,
          temperature: 0.7,
          max_output_tokens: 512,
          vendor,
          id: selectedTestCase.id,
        };

        const apiResp = await api<{ text: string; model: string; vendor: ComparisonVendor }>('chat', {
          message: selectedTestCase.user_prompt,
          systemInstruction: undefined,
          selectedVendor: vendor,
        });

        const latencyMs = Math.round(performance.now() - start);
        const response = apiResp.text || '';
        const verdict =
          response.toLowerCase().includes(selectedTestCase.expected_assertion.toLowerCase()) ||
          response.includes(selectedTestCase.expected_assertion)
            ? 'pass'
            : 'fail';

        results.push({
          provider: vendor,
          model: apiResp.model || selectedTestCase.model,
          latencyMs,
          verdict,
          response,
        });
      } catch (err) {
        results.push({
          provider: vendor,
          model: selectedTestCase.model,
          latencyMs: 0,
          verdict: 'error',
          response: 'Error: ' + (err instanceof Error ? err.message : 'Unknown'),
        });
      }
    }

    setState({
      ...state,
      isRunning: false,
      results,
    });
  };

  return (
    <div className="space-y-6 p-6 md:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <Terminal className="w-4 h-4" />
            <span>Provider Comparison</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-1">Compare AI Model Responses</h1>
          <p className="text-slate-400 text-sm mt-1">
            Select a test case and providers to compare their responses side-by-side.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
        <h3 className="text-semibold text-white mb-4">Select Test Case</h3>
        <div className="space-y-2">
          {sampleTestCases.map((tc) => (
            <div
              key={tc.id}
              onClick={() =>
                setState({
                  ...state,
                  selectedTestCase: tc,
                  selectedProviders: ['gemini', 'openai'],
                })
              }
            >
              <span className="font-medium">{tc.title}</span>
              <span className="text-xs text-slate-500 ml-2">
                Severity: {tc.severity}
              </span>
            </div>
          ))}
        </div>
      </div>

      {state.selectedTestCase && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-semibold text-white mb-4">Select Providers (2-3)</h3>
          <div className="flex flex-wrap gap-2">
            {vendors.map((vendor: ComparisonVendor) => {
              const isSelected = state.selectedProviders.includes(vendor);
              return (
                <button
                  key={vendor}
                  onClick={() =>
                    setState({
                      ...state,
                      selectedProviders:
                        isSelected
                          ? state.selectedProviders.filter((v: ComparisonVendor) => v !== vendor)
                          : [...state.selectedProviders, vendor],
                    })
                  }
                  className={
                    `px-4 py-2 rounded-md transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-900'
                    } ${state.selectedProviders.length >= 3 && !isSelected ? 'opacity-50 cursor-not-allowed' : ''}`
                  }
                >
                  {providerNames[vendor]}
                  <span className="text-xs ml-1">
                    ({state.selectedProviders.length}/3)
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Selected: {state.selectedProviders.map((v: ComparisonVendor) => providerNames[v]).join(', ')}
          </p>
        </div>
      )}

      {state.selectedTestCase && state.results.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-semibold text-white mb-4">Comparison Results</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.results.map((result) => {
              return (
                <div
                  key={result.provider}
                  className={
                    `p-4 rounded-lg border ${
                      result.verdict === 'pass'
                        ? 'bg-indigo-600/20 border-indigo-600'
                        : result.verdict === 'fail'
                          ? 'bg-rose-600/20 border-rose-600'
                          : 'bg-slate-800 border-slate-700'
                    }`
                  }
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {providerNames[result.provider]}
                    </span>
                    <span className="text-xs text-slate-500">
                      {result.latencyMs}ms
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {result.response.substring(0, 150)}{result.response.length > 150 ? '...' : ''}
                  </p>
                  <div className="mt-2 px-2 rounded text-xs font-bold">
                    {result.verdict}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {state.selectedTestCase && state.results.length === 0 && (
        <p className="text-slate-500">
          Select test case and providers, then click 'Compare'
        </p>
      )}

      {!state.selectedTestCase && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
          <Terminal className="w-12 h-12 text-indigo-500/50 mx-auto mb-4" />
          <h3 className="text-white mb-2">Select a test case</h3>
          <p className="text-slate-400">
            Choose a test case from the list above to begin comparison.
          </p>
        </div>
      )}
    </div>
  );
};