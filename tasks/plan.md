# Implementation Plan: Multi-Model Sandbox Environment — V1

**Source spec:** spec/SPEC-multi-model-sandbox.md

## Overview
Extend AetherFlow's sandbox environment to support arbitrary custom AI models beyond just Gemini, enabling evaluation, simulation, and red-teaming across multiple providers with consistent testing. This feature will allow users to define test cases in a provider-agnostic format, translate them to each provider's API format, and execute them to compare results across Gemini, OpenAI, and custom/local models.

## Architecture Decisions
- **Provider-agnostic test definitions**: YAML test cases that capture evaluation criteria without provider-specific fields
- **Translation layer**: Runtime mapping from provider-agnostic format to each provider's API format (Gemini, OpenAI, Custom)
- **Evaluation separation**: Assertion/grading logic independent of the generation provider
- **Incremental rollout**: Start with Gemini as default, add OpenAI and Custom as opt-in; maintain backward compatibility
- **Leverage existing abstraction**: Build on AetherFlow's existing provider selection and API layer rather than replacing it

## Task List

### Phase 1: Foundation
- [ ] **Task 1**: Design provider-agnostic test case schema
    - **Description**: Create a YAML schema for test cases that includes inputs, expected outputs, and evaluation criteria without referencing specific provider APIs
    - **Acceptance criteria**:
      - [ ] Schema defines: model, system_instruction, user_prompt, expected_assertion, severity
      - [ ] Schema does NOT include: provider-specific fields (model names, API keys, endpoint URLs)
      - [ ] Schema is valid YAML and can be parsed by existing config parser
    - **Dependencies**: None
    - **Files likely touched**: `src/lib/types.ts`
    - **Estimated scope**: S (1 file)

- [ ] **Task 2**: Implement test case storage and retrieval
    - **Description**: Add Firestore collection and CRUD operations for provider-agnostic test cases
    - **Acceptance criteria**:
      - [ ] Can create a test case via API
      - [ ] Can retrieve a test case by ID
      - [ ] Can list test cases with optional filters
      - [ ] Test cases persist across sessions
    - **Dependencies**: Task 1
    - **Files likely touched**: `src/lib/databaseService.ts`, `server.ts`
    - **Estimated scope**: S (1-2 files)

### Checkpoint: Foundation
- [ ] Tests pass: `pnpm eval:smoke` (relevant subset)
- [ ] Build succeeds: `pnpm build`
- [ ] Core data layer works for test cases

### Phase 2: Translation Layer
- [ ] **Task 3**: Create provider translation interfaces
    - **Description**: Define TypeScript interfaces that map provider-agnostic test cases to each provider's API format
    - **Acceptance criteria**:
      - [ ] Interface for Gemini translation
      - [ ] Interface for OpenAI translation
      - [ ] Interface for Custom model translation
      - [ ] All interfaces conform to a common base type
    - **Dependencies**: Task 1
    - **Files likely touched**: `src/lib/api.ts`, new file `src/lib/provider-translations.ts`
    - **Estimated scope**: S (1-2 files)

- [ ] **Task 4**: Implement Gemini translation
    - **Description**: Implement the translation layer for Gemini's API format (gemini-4-hydrogen model)
    - **Acceptance criteria**:
      - [ ] Can translate provider-agnostic test case to Gemini `generateContent` params
      - [ ] Output matches expected Gemini format: `{model, contents: [{role: 'user', parts: []}], config: {systemInstruction, temperature, maxOutputTokens}}`
      - [ ] Translation handles required fields and omits non-applicable fields
    - **Dependencies**: Task 3
    - **Files likely touched**: `src/lib/provider-translations.ts`
    - **Estimated scope**: S (1 file)

- [ ] **Task 5**: Implement OpenAI translation
    - **Description**: Implement the translation layer for OpenAI's Chat Completions API format
    - **Acceptance criteria**:
      - [ ] Can translate provider-agnostic test case to OpenAI `chat/completions` params
      - [ ] Output matches expected format: `{model, messages: [{role: 'system', content: ...}, {role: 'user', content: ...}], max_tokens, temperature}`
      - [ ] Handles `max_completion_tokens` if specified
    - **Dependencies**: Task 3
    - **Files likely touched**: `src/lib/provider-translations.ts`
    - **Estimated scope**: S (1 file)

- [ ] **Task 6**: Implement Custom/Local model translation
    - **Description**: Implement translation for custom models (Ollama, local APIs, etc.)
    - **Acceptance criteria**:
      - [ ] Uses base URL and model from test case config
      - [ ] Constructs proper API request format
      - [ ] Handles optional API key if configured
    - **Dependencies**: Task 3
    - **Files likely touched**: `src/lib/provider-translations.ts`
    - **Estimated scope**: S (1 file)

### Checkpoint: Translation Layer
- [ ] All three provider translations work correctly
- [ ] Build succeeds: `pnpm build`
- [ ] Unit tests for translation functions pass

### Phase 3: Sandbox Integration
- [ ] **Task 7**: Add provider selection to sandbox UI
    - **Description**: Update the sandbox view to allow selecting from supported providers (Gemini, OpenAI, Custom)
    - **Acceptance criteria**:
      - [ ] UI dropdown shows: Gemini, OpenAI, Custom
      - [ ] Selecting a provider updates the API configuration displayed
      - [ ] Existing sandbox functionality preserved for Gemini
    - **Dependencies**: Tasks 3-6
    - **Files likely touched**: `src/components/BuilderSandboxView.tsx`, `src/components/NoCodeCreatorView.tsx`
    - **Estimated scope**: M (2-3 files)

- [ ] **Task 8**: Implement multi-provider test case execution
    - **Description**: Modify the evaluation worker to execute test cases using the selected provider's translation layer
    - **Acceptance criteria**:
      - [ ] Worker can execute a test case with Gemini provider
      - [ ] Worker can execute a test case with OpenAI provider
      - [ ] Worker can execute a test case with Custom provider
      - [ ] Results are captured consistently regardless of provider
    - **Dependencies**: Tasks 3-6, Task 7
    - **Files likely touched**: `src/services/worker.ts` (or backend worker), `src/lib/databaseService.ts`
    - **Estimated scope**: M (2-3 files)

- [ ] **Task 9**: Add provider comparison view
    - **Description**: UI view that runs the same test case across multiple providers and displays side-by-side results
    - **Acceptance criteria**:
      - [ ] UI allows selecting a test case and 2-3 providers
      - [ ] Runs evaluations in parallel or sequence
      - [ ] Displays: response text, latency, provider, model name
      - [ ] Results can be compared for differences
    - **Dependencies**: Task 8, Task 1 (test case format)
    - **Files likely touched**: New component or page, API routes
    - **Estimated scope**: L (3-5 files)

### Checkpoint: Sandbox Integration
- [ ] End-to-end flow: select provider → execute test case → display results works
- [ ] All existing tests pass
- [ ] Manual testing: can create, select, and run test cases with different providers

### Phase 4: Polish
- [ ] **Task 10**: Add error handling and user feedback
    - **Description**: Handle translation errors, API errors, and display meaningful messages to users
    - **Acceptance criteria**:
      - [ ] API errors shown with readable messages
      - [ ] Translation errors (format mismatches) shown clearly
      - [ ] User can retry after error
    - **Dependencies**: Tasks 3-9
    - **Files likely touched**: Error boundaries, UI components
    - **Estimated scope**: S (1-2 files)

- [ ] **Task 11**: Update documentation and examples
    - **Description**: Add examples of provider-agnostic test cases and translation usage
    - **Acceptance criteria**:
      - [ ] Documentation explains test case schema
      - [ ] Documentation shows translation examples for each provider
      - [ ] Documentation includes "migration" guide from Gemini-only to multi-model
    - **Dependencies**: Tasks 1-9
    - **Files likely touched**: `docs/`, inline JSDoc comments
    - **Estimated scope**: S (1 file)

### Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] `pnpm lint` passes
- [ ] `pnpm build` passes
- [ ] Ready for review

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Provider format differences are greater than expected | Medium | Start with 2 providers, add third after validation; design schema to be deliberately minimal |
| Translation layer becomes too complex | Medium | Keep schema minimal; each translation function should be < 50 lines; add complexity only if needed |
| UI becomes cluttered with provider options | Low | Start with Gemini default, add selector opt-in; comparison view as separate feature |
| Existing Gemini-only users break | Low | Maintain Gemini as default; new provider selection is opt-in; backward compatible |

## Plan Document
Created from approved spec SPEC-multi-model-sandbox.md. Supports the multi-model sandbox feature as the next implementation cycle for AetherFlow.