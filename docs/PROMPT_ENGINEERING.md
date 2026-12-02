# SyllabusForge AI — Prompt Engineering Architecture

## 1. Modular Prompt Design

Prompts are separated into versioned modules under `server/src/prompts/`:
- `promptVersions.js`: Explicit version identifiers (`generator-v1.0`, `mcq-v1.0`, `debugging-v1.0`) stored on every `generation_batches` and `generation_attempts` record.
- `generator.system.js`: Core system instructions, untrusted-input boundaries, and insufficient-source directives.
- `mcq.prompt.js`: Four-option distinctness rules, distractor plausibility, and prohibition of "All/None of the above".
- `debugging.prompt.js`: Defect design rules for Python, JavaScript, and SQL (`buggyCode`, `expectedBehavior`, `bugDescription`, `correctedCode`).
- `bloomTaxonomy.js`: Six cognitive tiers (*Remember*, *Understand*, *Apply*, *Analyze*, *Evaluate*, *Create*) with compatibility enforcement (e.g., *Create* requires debugging or mixed question types).

---

## 2. Prompt Injection Defenses

All educator-supplied fields—document content, titles, learning objectives, and additional instructions—are treated as untrusted data:
1. **Strict Delimiters:** Untrusted content is enclosed inside `<EDUCATOR_INSTRUCTIONS>` and `<SOURCE_CONTENT>` XML-style tags.
2. **System Instruction Isolation:** Passed via Gemini's dedicated `systemInstruction` config parameter.
3. **Structured Output Enforcement:** `responseMimeType: 'application/json'` and `responseJsonSchema` constrain the model output shape.
4. **Post-Generation Validation:** Every response passes through `generationValidation.service.js` before database persistence.

---

## 3. Bounded Repair Strategy

If the initial structured output fails deterministic validation (e.g., wrong question count, duplicate options, or fabricated source quote):
- At most `GENERATOR_MAX_REPAIR_ATTEMPTS` (default `1`) repair call is made.
- `buildRepairPrompt()` supplies the exact validation errors back to Gemini and requests a corrected JSON object.
- If repair also fails validation, the batch is marked `failed` and zero questions are persisted.
