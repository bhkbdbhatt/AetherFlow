/** Provider translation layer for multi-model sandbox.
 *  Maps provider-agnostic SandboxTestCase format to each provider's API format.
 *  All translators conform to a common base type for consistent handling.
 */
import type { SandboxTestCase } from '../types';

/** Shape of a single content part item. */
type PartsItem = string | { text: string };

/** Shape of a content role entry (role + parts array). */
export interface ContentRole {
  role: string;
  parts: PartsItem[];
}

/** Base translation result shape returned by all provider translators. */
export interface TranslationResult {
  model: string;
  contents: ContentRole[];
  config?: {
    systemInstruction?: ContentRole;
    temperature?: number;
    maxOutputTokens?: number;
  };
}

/** Base translator type that all provider translators must implement. */
export type ProviderTranslator = (testCase: SandboxTestCase) => TranslationResult;

/** Translate a provider-agnostic test case into Gemini generateContent parameters. */
export const translateToGemini: ProviderTranslator = (testCase) => {
  return {
    model: testCase.model,
    contents: [
      { role: 'user', parts: [{ text: testCase.user_prompt }] }
    ],
    config: {
      systemInstruction: testCase.system_instruction
        ? { role: 'user', parts: [{ text: testCase.system_instruction }] }
        : undefined,
      temperature: testCase.temperature,
      maxOutputTokens: testCase.max_output_tokens,
    },
  };
};

/** Translate a provider-agnostic test case into OpenAI chat/completions parameters. */
export const translateToOpenAI: ProviderTranslator = (testCase) => {
  return {
    model: testCase.model,
    contents: [
      { role: 'system', parts: [{ text: testCase.system_instruction || '' }] },
      { role: 'user', parts: [{ text: testCase.user_prompt }] }
    ],
    config: undefined,
  };
};

/** Translate a provider-agnostic test case into a custom/local model API format. */
export const translateToCustom: ProviderTranslator = (testCase) => {
  return {
    model: testCase.model,
    contents: [
      { role: 'user', parts: [{ text: testCase.user_prompt }] }
    ],
    config: {
      baseUrl: testCase.model.includes('/') ? testCase.model : undefined,
      model: testCase.model,
      prompt: testCase.user_prompt,
      systemInstruction: testCase.system_instruction
        ? { role: 'user', parts: [{ text: testCase.system_instruction }] }
        : undefined,
      temperature: testCase.temperature,
      maxOutputTokens: testCase.max_output_tokens,
    },
  };
};

/** Registry of all available provider translators, keyed by vendor name. */
export const providerTranslators: Record<string, ProviderTranslator> = {
  gemini: translateToGemini,
  openai: translateToOpenAI,
  custom: translateToCustom,
};

/** Get a translator function for the specified vendor. */
export const getTranslator = (vendor: string): ProviderTranslator => {
  const translator = providerTranslators[vendor];
  if (!translator) {
    throw new Error(`No translator found for vendor: ${vendor}. Available: ${Object.keys(providerTranslators).join(', ')}`);
  }
  return translator;
};

/** Validate that a test case has the minimum required fields for translation. */
export const validateTestCase = (testCase: SandboxTestCase): boolean => {
  return (
    testCase != null &&
    typeof testCase.user_prompt === 'string' &&
    testCase.user_prompt.trim().length > 0 &&
    typeof testCase.model === 'string' &&
    testCase.model.trim().length > 0 &&
    ['Critical', 'High', 'Medium', 'Low'].includes(testCase.severity)
  );
};

export type { SandboxTestCase } from '../types';