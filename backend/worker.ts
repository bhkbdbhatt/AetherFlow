import 'dotenv/config';
import { setTimeout as pause } from 'node:timers/promises';
import { drain, database } from './jobs';
import { providerOptions } from './providers';
import { translateToGemini, translateToOpenAI, translateToCustom, getTranslator, type SandboxTestCase, type TranslationResult } from '../src/lib/provider-translations';

// Translate a sandbox test case to the specified provider's API format
function translateTestCase(testCase: SandboxTestCase, vendor: string): TranslationResult {
  const translator = getTranslator(vendor);
  return translator(testCase);
}

// Execute a single sandbox test case using the selected provider
async function executeSandboxTestCase(testCase: SandboxTestCase, vendor: string): Promise<{ passed: boolean; verdict: string; latencyMs: number; response: string }> {
  const start = performance.now();
  const translated = translateTestCase(testCase, vendor);
  
  let outcome = 'error';
  let providerStatus: number | null = null;
  
  try {
    // Use the API to generate a response
    const apiResp = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.FIREBASE_ADMIN_TOKEN || ''}`,
      },
      body: JSON.stringify({
        vendor,
        message: testCase.user_prompt,
        systemInstruction: testCase.system_instruction,
      }),
    });
    
    if (apiResp.ok) {
      const data = await apiResp.json();
      const answer = data.text?.trim() || '';
      outcome = answer === testCase.expected_assertion ? 'pass' : 'fail';
    } else {
      providerStatus = apiResp.status;
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'status' in error && typeof error.status === 'number') {
      providerStatus = (error as { status: number }).status;
    }
  }
  
  const latencyMs = Math.round(performance.now() - start);
  const passed = outcome === 'pass';
  const verdict = outcome;
  const response = passed ? testCase.expected_assertion : '[redacted]';
  
  return { passed, verdict, latencyMs, response };
}

// Run sandbox test cases loop
async function runSandboxTestCases() {
  const snap = await database().collection('sandboxTestCases').get();
  const docs = snap.docs.map((d) => {
    const data = d.data() as SandboxTestCase;
    return { id: d.id, ...data } as SandboxTestCase;
  });
  
  for (const testCase of docs) {
    // Skip if already processed recently
    if (testCase.lastExecutedAt && Date.now() - testCase.lastExecutedAt < 60000) continue;
    
    const vendor = testCase.vendor || 'gemini';
    try {
      const result = await executeSandboxTestCase(testCase, vendor);
      
      // Store result back to Firestore
      await database().collection('sandboxTestCases').doc(testCase.id!.toString()).update({
        lastExecutedAt: Date.now(),
        lastResult: result,
        executionCount: (testCase.executionCount ?? 0) + 1,
      });
    } catch (err) {
      console.error(`Sandbox test case ${testCase.id} execution failed:`, err);
    }
  }
}

// Modified drain function to include sandbox test cases
export async function drainSandbox() {
  try {
    await runSandboxTestCases();
  } catch (err) {
    console.error('Sandbox test case drain failed:', err);
  }
}

if (!providerOptions().some(p=>p.configured)) throw Error('Configure at least one AI provider.');
let stopping = false;
process.once('SIGTERM', () => { stopping = true; });
process.once('SIGINT', () => { stopping = true; });
do {
  try {
    if (await drain()) continue;
  } catch {
    console.error('Evaluation worker failed. Check Firestore configuration and access.');
    if (process.argv.includes('--once')) process.exitCode = 1;
  }
  if (!process.argv.includes('--once')) await pause(5000);
} while (!stopping && !process.argv.includes('--once'));
await database().terminate();