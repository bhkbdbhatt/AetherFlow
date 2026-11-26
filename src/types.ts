export type ActiveTab = 'dashboard' | 'builder' | 'eval' | 'release' | 'growth' | 'docs';

export type ChatVendor = 'gemini' | 'openai' | 'anthropic' | 'custom';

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

export interface EvalResult {
  id: string;
  title: string;
  category: string;
  passed: boolean;
  latencyMs: number;
  details: string;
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
