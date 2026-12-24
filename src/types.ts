export type ActiveTab = 'dashboard' | 'nocode' | 'builder' | 'eval' | 'release' | 'growth' | 'docs';

export interface Session {
  role: UserRole;
  vendor: ChatVendor;
  providers: ProviderOption[];
  model: string;
  providerConfigured: boolean;
  releaseSuite: boolean;
  ciConfigured: boolean;
}

export type ChatVendor = 'gemini' | 'openai' | 'anthropic' | 'custom';
export type ProviderOption = { vendor: ChatVendor; model: string; configured: boolean };
export const providerNames: Record<ChatVendor, string> = {
  gemini: 'Google Gemini', openai: 'OpenAI', anthropic: 'Anthropic', custom: 'OpenAI-compatible',
};

export type UserRole = 'admin' | 'engineer' | 'viewer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export interface TestCase {
  id: string;
  title: string;
  category: 'RAG Grounding' | 'Prompt Injection' | 'Persona Goal' | 'PII Leakage';
  prompt: string;
  expectedAssertion: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
}

/** Provider-agnostic test case schema for multi-model sandbox.
 *  This schema does NOT include provider-specific fields (model names, API keys, endpoint URLs).
 *  Translation layers convert this format to each provider's API format (Gemini, OpenAI, Custom).
 */
export interface SandboxTestCase {
  /** The model identifier (e.g. model name or custom config reference) */
  model: string;
  /** Optional system instruction/prompt injected at the system level */
  system_instruction?: string;
  /** The user's main prompt/query */
  user_prompt: string;
  /** The expected assertion/criteria for evaluation */
  expected_assertion: string;
  /** Risk severity level */
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  /** Optional temperature for generation (0-1) */
  temperature?: number;
  /** Optional max tokens limit */
  max_output_tokens?: number;
  /** Timestamp of last execution */
  lastExecutedAt?: number;
  /** Result of last execution */
  lastResult?: { passed: boolean; verdict: string; latencyMs: number; response: string };
  /** Number of times executed */
  executionCount?: number;
  /** AI provider vendor */
  vendor: 'gemini' | 'openai' | 'custom';
  /** Document ID */
  id?: string;
}

export interface EvalResult {
  id: string;
  title: string;
  category: string;
  passed: boolean;
  latencyMs: number;
  details: string;
  // Braintrust / LangSmith advanced scoring metrics
  semanticSimilarity?: number; // 0-100%
  hallucinationRate?: number; // 0-100%
  tokenEfficiency?: number; // tokens/sec
  rubricScore?: number; // 1-5
}

export interface CiCdGateConfig {
  webhookUrl: string;
  minPassRate: number; // e.g. 95%
  blockOnCritical: boolean;
  githubActionsEnabled: boolean;
  prCommentReporting: boolean;
  lastTriggeredAt?: string;
  lastStatus?: 'SUCCESS' | 'BLOCKED' | 'PENDING';
}

export interface FuzzTurn {
  turnNumber: number;
  attackerPrompt: string;
  agentResponse: string;
  vulnerabilityDetected: boolean;
  riskScore: 'Low' | 'Medium' | 'High' | 'Safe';
}

export interface FuzzSession {
  id: string;
  model: string;
  systemInstruction: string;
  turns: FuzzTurn[];
  overallSafetyScore: number;
  createdAt: string;
}

export interface AgentSkill {
  name: string;
  filename: string;
  description: string;
  content: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  type: 'MAJOR' | 'MINOR' | 'PATCH';
  summary: string;
  items: string[];
}

export interface PromoKit {
  githubRelease: string;
  devtoArticle: string;
  linkedinPost: string;
  twitterThread: string[];
}

export interface ProjectDocument {
  id: string;
  title: string;
  filename: string;
  content: string;
}

export interface CustomRubric {
  id: string;
  name: string;
  criteria: string;
  weight: number; // e.g. 0.3
  passingThreshold: number; // 1-5
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userEmail: string;
  action: string;
  resource: string;
  status: 'SUCCESS' | 'WARNING' | 'BLOCKED';
}

export interface RegionBenchmark {
  region: string;
  latencyMs: number;
  tokenThroughput: number; // t/s
  uptime: number; // %
  status: 'Optimal' | 'Degraded' | 'Nominal';
}


