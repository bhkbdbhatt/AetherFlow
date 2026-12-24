# Sandbox Multi-Model Environment Plan

## Problem Statement
How Might We create a sandbox environment that supports arbitrary custom AI models (not just Gemini) for evaluation, simulation, and red-teaming, with consistent testing across different providers?

## Recommended Direction
Focus on provider-agnostic evaluation framework (Variation 6) with elements of model-agnostic test definitions (Variation 1). The core insight: AetherFlow already has a provider selection and generation layer. The missing piece is consistent evaluation across providers.

The plan should:
1. Design provider-agnostic test cases - YAML definitions with inputs/outputs that don't hardcode provider-specific fields
2. Create a translation layer - Map test case inputs to each provider's API format at runtime
3. Keep evaluation separate - The assertion/grading logic should work regardless of which provider generated the response
4. Start with 2-3 providers - Gemini, OpenAI, and a Custom/Local model as the initial target

This approach leverages existing abstraction layers in the codebase while solving the core problem: consistent testing across different AI models.

## Key Assumptions to Validate
- [ ] Test definitions can capture the essential elements needed for evaluation without provider-specific details
- [ ] The translation layer can handle the format differences without excessive complexity
- [ ] Users find value in testing their custom models alongside established providers
- [ ] The feature doesn't bloat the UI/SDK with too many configuration options

## MVP Scope
- Define a minimal test case format that works across 3 providers (Gemini, OpenAI, Custom)
- Implement translation layer for Gemini → OpenAI → Custom
- Add a "Compare providers" view in the UI
- Keep the existing free/Pro plans functional
- **NOT doing:** Supporting all possible providers upfront, building a full model registry, or creating a local model hosting service

## Not Doing (and why)
- ❌ Support 20+ providers at launch - start with 3, iterate
- ❌ Create a model hosting service - focus on evaluation, not generation hosting
- ❌ Redesign the entire UI at once - iterate on existing patterns
- ❌ Make test definitions Turing-complete - keep them simple and declarative

## Open Questions
- What minimal test case fields are needed to evaluate quality across providers?
- How much translation overhead is acceptable before tests become unwieldy?
- Should there be a "write your own prompt" mode or only predefined templates?

## Plan Context
This plan extends AetherFlow's existing capabilities to support custom and multiple AI models in the sandbox environment, complementing the current user/one-time pricing plans (Free, Sandbox $19/month, Pro $29/month, Lifetime $149 one-time, Enterprise custom).