import { env } from '../config/env.js';
import { PROMPT_VERSIONS } from '../prompts/promptVersions.js';
import { buildCriticPrompt, buildCriticRepairPrompt } from '../utils/auditPromptBuilder.js';
import { generateStructuredAudit } from './gemini.service.js';
import { validateAuditResponse } from './auditValidation.service.js';

export async function runCriticEvaluation({ questionSnapshot, sections, generationConfig }) {
  const startTime = Date.now();
  const criticModel = (env.CRITIC_MODEL && env.CRITIC_MODEL.trim()) || env.GEMINI_MODEL;
  const promptVersion = `${PROMPT_VERSIONS.CRITIC}|${
    questionSnapshot.questionType === 'debugging'
      ? PROMPT_VERSIONS.DEBUGGING_CRITIC
      : PROMPT_VERSIONS.MCQ_CRITIC
  }`;

  const { systemInstruction, userPrompt } = buildCriticPrompt({
    questionSnapshot,
    sections,
    generationConfig
  });

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let hasInputTokens = false;
  let hasOutputTokens = false;

  const firstAttempt = await generateStructuredAudit({ systemInstruction, userPrompt });

  if (typeof firstAttempt.inputTokens === 'number') {
    totalInputTokens += firstAttempt.inputTokens;
    hasInputTokens = true;
  }
  if (typeof firstAttempt.outputTokens === 'number') {
    totalOutputTokens += firstAttempt.outputTokens;
    hasOutputTokens = true;
  }

  if (!firstAttempt.ok) {
    return {
      ok: false,
      errorCode: firstAttempt.errorCategory,
      message: firstAttempt.message,
      criticModel,
      promptVersion,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: firstAttempt.latencyMs || (Date.now() - startTime)
    };
  }

  const firstValidation = validateAuditResponse(firstAttempt.rawText, sections);
  if (firstValidation.valid) {
    return {
      ok: true,
      data: firstValidation.data,
      criticModel: firstAttempt.modelName || criticModel,
      promptVersion,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  if (env.CRITIC_MAX_REPAIR_ATTEMPTS < 1) {
    return {
      ok: false,
      errorCode: firstValidation.errorCategory,
      message: 'Critic output failed validation.',
      criticModel: firstAttempt.modelName || criticModel,
      promptVersion,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  const repairPrompt = buildCriticRepairPrompt({
    originalPrompt: userPrompt,
    validationErrors: firstValidation.errors,
    rawResponse: firstAttempt.rawText
  });

  const repairAttempt = await generateStructuredAudit({
    systemInstruction,
    userPrompt: repairPrompt
  });

  if (typeof repairAttempt.inputTokens === 'number') {
    totalInputTokens += repairAttempt.inputTokens;
    hasInputTokens = true;
  }
  if (typeof repairAttempt.outputTokens === 'number') {
    totalOutputTokens += repairAttempt.outputTokens;
    hasOutputTokens = true;
  }

  if (!repairAttempt.ok) {
    return {
      ok: false,
      errorCode: repairAttempt.errorCategory,
      message: repairAttempt.message,
      criticModel,
      promptVersion,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  const repairValidation = validateAuditResponse(repairAttempt.rawText, sections);
  if (repairValidation.valid) {
    return {
      ok: true,
      data: repairValidation.data,
      criticModel: repairAttempt.modelName || criticModel,
      promptVersion,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  return {
    ok: false,
    errorCode: repairValidation.errorCategory,
    message: 'Critic output could not be validated after repair.',
    criticModel: repairAttempt.modelName || criticModel,
    promptVersion,
    inputTokens: hasInputTokens ? totalInputTokens : null,
    outputTokens: hasOutputTokens ? totalOutputTokens : null,
    latencyMs: Date.now() - startTime
  };
}
