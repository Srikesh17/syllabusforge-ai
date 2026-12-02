import { env } from '../config/env.js';
import { PROMPT_VERSIONS } from '../prompts/promptVersions.js';
import { buildGenerationPrompt, buildRepairPrompt } from '../utils/promptBuilder.js';
import { generateStructuredAssessment } from './gemini.service.js';
import { validateGeneratedAssessment } from './generationValidation.service.js';
import * as attemptRepository from '../repositories/generationAttempt.repository.js';

export async function runGeneratorPipeline({
  batchId,
  assessmentTitle,
  documentTitle,
  subject,
  topic,
  learningObjectives,
  sections,
  config
}) {
  const startTime = Date.now();
  const promptVersion = `${PROMPT_VERSIONS.GENERATOR}|${
    config.questionType === 'mcq'
      ? PROMPT_VERSIONS.MCQ
      : config.questionType === 'debugging'
      ? PROMPT_VERSIONS.DEBUGGING
      : `${PROMPT_VERSIONS.MCQ}+${PROMPT_VERSIONS.DEBUGGING}`
  }`;

  const { systemInstruction, userPrompt } = buildGenerationPrompt({
    assessmentTitle,
    documentTitle,
    subject,
    topic,
    learningObjectives,
    sections,
    config
  });

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let hasInputTokens = false;
  let hasOutputTokens = false;

  const firstAttempt = await generateStructuredAssessment({
    systemInstruction,
    userPrompt
  });

  if (typeof firstAttempt.inputTokens === 'number') {
    totalInputTokens += firstAttempt.inputTokens;
    hasInputTokens = true;
  }
  if (typeof firstAttempt.outputTokens === 'number') {
    totalOutputTokens += firstAttempt.outputTokens;
    hasOutputTokens = true;
  }

  if (!firstAttempt.ok) {
    await attemptRepository.recordAttempt({
      batchId,
      attemptNumber: 1,
      modelName: env.GEMINI_MODEL,
      promptVersion,
      status: firstAttempt.errorCategory === 'timeout'
        ? 'timeout'
        : firstAttempt.errorCategory === 'rate_limited'
        ? 'rate_limited'
        : 'provider_error',
      errorCategory: firstAttempt.errorCategory,
      latencyMs: firstAttempt.latencyMs || (Date.now() - startTime)
    });

    return {
      status: 'failed',
      errorCode: firstAttempt.errorCategory,
      message: firstAttempt.message,
      promptVersion,
      modelName: env.GEMINI_MODEL,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  const firstValidation = validateGeneratedAssessment(firstAttempt.rawText, config, sections);

  if (firstValidation.valid) {
    const attemptStatus = firstValidation.insufficientSource ? 'insufficient_source' : 'success';
    await attemptRepository.recordAttempt({
      batchId,
      attemptNumber: 1,
      modelName: firstAttempt.modelName || env.GEMINI_MODEL,
      promptVersion,
      status: attemptStatus,
      inputTokens: firstAttempt.inputTokens,
      outputTokens: firstAttempt.outputTokens,
      latencyMs: firstAttempt.latencyMs
    });

    return {
      status: firstValidation.insufficientSource ? 'insufficient_source' : 'completed',
      data: firstValidation.data,
      promptVersion,
      modelName: firstAttempt.modelName || env.GEMINI_MODEL,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  await attemptRepository.recordAttempt({
    batchId,
    attemptNumber: 1,
    modelName: firstAttempt.modelName || env.GEMINI_MODEL,
    promptVersion,
    status: firstValidation.errorCategory,
    errorCategory: firstValidation.errorCategory,
    inputTokens: firstAttempt.inputTokens,
    outputTokens: firstAttempt.outputTokens,
    latencyMs: firstAttempt.latencyMs
  });

  if (env.GENERATOR_MAX_REPAIR_ATTEMPTS < 1) {
    return {
      status: 'failed',
      errorCode: firstValidation.errorCategory,
      message: 'Generated assessment failed validation.',
      promptVersion,
      modelName: firstAttempt.modelName || env.GEMINI_MODEL,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  const repairPrompt = buildRepairPrompt({
    originalPrompt: userPrompt,
    validationErrors: firstValidation.errors,
    rawResponse: firstAttempt.rawText
  });

  const repairAttempt = await generateStructuredAssessment({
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
    await attemptRepository.recordAttempt({
      batchId,
      attemptNumber: 2,
      modelName: env.GEMINI_MODEL,
      promptVersion,
      status: 'repair_failed',
      errorCategory: repairAttempt.errorCategory,
      latencyMs: repairAttempt.latencyMs || (Date.now() - startTime)
    });

    return {
      status: 'failed',
      errorCode: repairAttempt.errorCategory,
      message: repairAttempt.message,
      promptVersion,
      modelName: env.GEMINI_MODEL,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  const repairValidation = validateGeneratedAssessment(repairAttempt.rawText, config, sections);

  if (repairValidation.valid) {
    const attemptStatus = repairValidation.insufficientSource
      ? 'insufficient_source'
      : 'repaired_success';

    await attemptRepository.recordAttempt({
      batchId,
      attemptNumber: 2,
      modelName: repairAttempt.modelName || env.GEMINI_MODEL,
      promptVersion,
      status: attemptStatus,
      inputTokens: repairAttempt.inputTokens,
      outputTokens: repairAttempt.outputTokens,
      latencyMs: repairAttempt.latencyMs
    });

    return {
      status: repairValidation.insufficientSource ? 'insufficient_source' : 'completed',
      data: repairValidation.data,
      promptVersion,
      modelName: repairAttempt.modelName || env.GEMINI_MODEL,
      inputTokens: hasInputTokens ? totalInputTokens : null,
      outputTokens: hasOutputTokens ? totalOutputTokens : null,
      latencyMs: Date.now() - startTime
    };
  }

  await attemptRepository.recordAttempt({
    batchId,
    attemptNumber: 2,
    modelName: repairAttempt.modelName || env.GEMINI_MODEL,
    promptVersion,
    status: 'repair_failed',
    errorCategory: repairValidation.errorCategory,
    inputTokens: repairAttempt.inputTokens,
    outputTokens: repairAttempt.outputTokens,
    latencyMs: repairAttempt.latencyMs
  });

  return {
    status: 'failed',
    errorCode: repairValidation.errorCategory,
    message: 'Generated assessment could not be validated after repair attempt.',
    promptVersion,
    modelName: repairAttempt.modelName || env.GEMINI_MODEL,
    inputTokens: hasInputTokens ? totalInputTokens : null,
    outputTokens: hasOutputTokens ? totalOutputTokens : null,
    latencyMs: Date.now() - startTime
  };
}
