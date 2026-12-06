# SyllabusForge AI — Independent Critic AI Architecture

## 1. Overview
The Critic AI is an independent quality reviewer implemented in `server/src/services/critic.service.js` and `server/src/services/audit.service.js`. It evaluates persisted question revisions against the exact immutable `generation_source_snapshots` captured during generation.

## 2. Procedural Independence
- **Separate Inference Request:** The Critic never shares conversation history or hidden reasoning with the Generator.
- **Configurable Model:** Uses `CRITIC_MODEL` if configured, falling back to `GEMINI_MODEL`.
- **Independent Answer Derivation:** For MCQs, the Critic is instructed to derive the expected answer from `<SOURCE_CONTENT>` before comparing with the Generator's `correctOptionId`.
- **Limitation:** When both Generator and Critic use the same underlying Gemini model family, procedural separation reduces anchoring bias but does not guarantee statistical independence against correlated model errors.

## 3. Two-Layer Hallucination Detection
1. **Layer 1 (Deterministic Verification):** `auditValidation.service.js` verifies all Critic-cited `sectionId`s and verbatim quotations against the immutable source snapshot. Fabricated Critic evidence is rejected.
2. **Layer 2 (Semantic Evaluation):** The Critic evaluates whether the question, declared answer, and explanation are genuinely supported by the source, distinguishing unsupported claims from direct contradictions.
