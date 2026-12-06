import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { withTransaction } from '../config/db.js';
import { isGeminiConfigured } from '../config/gemini.js';
import { ApiError } from '../utils/ApiError.js';
import { computeContentHash } from '../utils/contentHash.js';
import { buildSourceSections } from '../utils/sourceSectionBuilder.js';
import { PROMPT_VERSIONS } from '../prompts/promptVersions.js';
import * as documentRepository from '../repositories/document.repository.js';
import * as generationRepository from '../repositories/generation.repository.js';
import * as snapshotRepository from '../repositories/sourceSnapshot.repository.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as aiUsageService from './aiUsage.service.js';
import { runGeneratorPipeline } from './generator.service.js';
import { triggerAutomaticBatchAudit } from './pipelineOrchestrator.service.js';
import { logActivity } from './activity.service.js';

let bypassProviderConfigCheck = false;

export function setBypassProviderConfigCheck(val) {
  bypassProviderConfigCheck = Boolean(val);
}

export async function createGeneration(userId, payload) {
  if (!isGeminiConfigured() && !bypassProviderConfigCheck) {
    throw new ApiError(
      503,
      'AI assessment generation is not configured on this server.',
      'AI_PROVIDER_UNCONFIGURED'
    );
  }

  const existingBatch = await generationRepository.findBatchByRequestId(userId, payload.requestId);
  if (existingBatch) {
    const existingQuestions = existingBatch.status === 'completed'
      ? await questionRepository.listQuestionsByBatchId(existingBatch.id, userId)
      : [];
    return { batch: existingBatch, questions: existingQuestions, deduplicated: true };
  }

  const doc = await documentRepository.findDocumentById(payload.documentId);
  if (!doc || doc.user_id !== userId) {
    throw new ApiError(404, 'Educational document not found or access denied.');
  }

  if (doc.status === 'archived') {
    throw new ApiError(400, 'Cannot generate assessments from an archived document.', 'ARCHIVED_DOCUMENT');
  }

  const content = (doc.content || '').trim();
  if (content.length < 30) {
    throw new ApiError(
      400,
      'Document content is too short to generate an assessment. Please add more educational material.',
      'INSUFFICIENT_SOURCE_CONTENT'
    );
  }

  if (content.length > env.GENERATOR_MAX_SOURCE_LENGTH) {
    throw new ApiError(
      400,
      `Document exceeds the maximum source length of ${env.GENERATOR_MAX_SOURCE_LENGTH} characters. Please shorten the document or split it into smaller modules.`,
      'SOURCE_TOO_LARGE'
    );
  }

  await aiUsageService.checkPreGenerationLimits(userId);

  const sections = buildSourceSections(doc.content);
  const contentHash = computeContentHash(doc.content);
  const promptVersion = PROMPT_VERSIONS.GENERATOR;

  const configuration = {
    questionType: payload.questionType,
    questionCount: payload.questionCount,
    typeDistribution: payload.typeDistribution || null,
    difficulty: payload.difficulty,
    bloomLevel: payload.bloomLevel,
    targetAudience: payload.targetAudience,
    programmingLanguage: payload.programmingLanguage || null,
    additionalInstructions: payload.additionalInstructions || ''
  };

  const batch = await withTransaction(async (client) => {
    await aiUsageService.reserveUserDailyQuota(client, userId);

    const createdBatch = await generationRepository.createBatch(client, {
      userId,
      documentId: doc.id,
      requestId: payload.requestId,
      assessmentTitle: payload.assessmentTitle,
      documentVersion: doc.version,
      sourceContentHash: contentHash,
      configuration,
      requestedCount: payload.questionCount,
      modelName: env.GEMINI_MODEL,
      promptVersion
    });

    await snapshotRepository.createSnapshot(client, {
      batchId: createdBatch.id,
      documentTitle: doc.title,
      documentVersion: doc.version,
      sourceContent: doc.content,
      sourceSections: sections,
      sourceContentHash: contentHash
    });

    return createdBatch;
  });

  const pipelineResult = await runGeneratorPipeline({
    batchId: batch.id,
    assessmentTitle: payload.assessmentTitle,
    documentTitle: doc.title,
    subject: doc.subject,
    topic: doc.topic,
    learningObjectives: doc.learning_objectives,
    sections,
    config: configuration
  });

  await aiUsageService.recordTokenUsage(
    userId,
    pipelineResult.inputTokens,
    pipelineResult.outputTokens
  );

  if (pipelineResult.status === 'completed') {
    const finalized = await withTransaction(async (client) => {
      const updatedBatch = await generationRepository.finalizeBatchCompleted(client, {
        batchId: batch.id,
        generatedCount: pipelineResult.data.questions.length,
        inputTokens: pipelineResult.inputTokens,
        outputTokens: pipelineResult.outputTokens,
        latencyMs: pipelineResult.latencyMs
      });

      if (!updatedBatch) {
        return null;
      }

      const persistedQuestions = await questionRepository.insertQuestionsBatch(
        client,
        batch.id,
        pipelineResult.data.questions
      );

      return { batch: updatedBatch, questions: persistedQuestions };
    });

    await logActivity(userId, 'generation_completed', 'generation_batch', batch.id, {
      assessmentTitle: payload.assessmentTitle,
      generatedCount: pipelineResult.data.questions.length
    });

    const auditSummary = await triggerAutomaticBatchAudit(userId, batch.id);
    const refreshedQuestions = await questionRepository.listQuestionsByBatchId(batch.id, userId);

    return {
      batch: finalized?.batch || batch,
      questions: refreshedQuestions.length > 0 ? refreshedQuestions : (finalized?.questions || []),
      auditSummary
    };
  }

  const terminalBatch = await generationRepository.finalizeBatchTerminal(null, {
    batchId: batch.id,
    status: pipelineResult.status,
    errorCode: pipelineResult.errorCode || pipelineResult.status,
    inputTokens: pipelineResult.inputTokens,
    outputTokens: pipelineResult.outputTokens,
    latencyMs: pipelineResult.latencyMs
  });

  await logActivity(userId, `generation_${pipelineResult.status}`, 'generation_batch', batch.id, {
    assessmentTitle: payload.assessmentTitle,
    errorCode: pipelineResult.errorCode
  });

  return {
    batch: terminalBatch,
    questions: [],
    warnings: pipelineResult.data?.warnings || (pipelineResult.message ? [pipelineResult.message] : [])
  };
}

export async function retryGeneration(userId, batchId) {
  if (!isGeminiConfigured() && !bypassProviderConfigCheck) {
    throw new ApiError(
      503,
      'AI assessment generation is not configured on this server.',
      'AI_PROVIDER_UNCONFIGURED'
    );
  }

  const originalBatch = await generationRepository.findBatchById(batchId, userId);
  if (!originalBatch) {
    throw new ApiError(404, 'Generation batch not found or access denied.');
  }

  if (originalBatch.status !== 'failed') {
    throw new ApiError(
      400,
      'Only failed generation batches can be retried.',
      'INVALID_RETRY_STATE'
    );
  }

  const snapshot = await snapshotRepository.findSnapshotByBatchId(batchId, userId);
  if (!snapshot) {
    throw new ApiError(404, 'Original source snapshot not found.');
  }

  await aiUsageService.checkPreGenerationLimits(userId);

  const newRequestId = crypto.randomUUID();
  const configuration = originalBatch.configuration;

  const newBatch = await withTransaction(async (client) => {
    await aiUsageService.reserveUserDailyQuota(client, userId);

    const createdBatch = await generationRepository.createBatch(client, {
      userId,
      documentId: originalBatch.document_id,
      requestId: newRequestId,
      assessmentTitle: originalBatch.assessment_title,
      documentVersion: snapshot.document_version,
      sourceContentHash: snapshot.source_content_hash,
      configuration,
      requestedCount: originalBatch.requested_count,
      modelName: env.GEMINI_MODEL,
      promptVersion: originalBatch.prompt_version
    });

    await snapshotRepository.createSnapshot(client, {
      batchId: createdBatch.id,
      documentTitle: snapshot.document_title,
      documentVersion: snapshot.document_version,
      sourceContent: snapshot.source_content,
      sourceSections: snapshot.source_sections,
      sourceContentHash: snapshot.source_content_hash
    });

    return createdBatch;
  });

  const pipelineResult = await runGeneratorPipeline({
    batchId: newBatch.id,
    assessmentTitle: originalBatch.assessment_title,
    documentTitle: snapshot.document_title,
    subject: '',
    topic: '',
    learningObjectives: '',
    sections: snapshot.source_sections,
    config: configuration
  });

  await aiUsageService.recordTokenUsage(
    userId,
    pipelineResult.inputTokens,
    pipelineResult.outputTokens
  );

  if (pipelineResult.status === 'completed') {
    const finalized = await withTransaction(async (client) => {
      const updatedBatch = await generationRepository.finalizeBatchCompleted(client, {
        batchId: newBatch.id,
        generatedCount: pipelineResult.data.questions.length,
        inputTokens: pipelineResult.inputTokens,
        outputTokens: pipelineResult.outputTokens,
        latencyMs: pipelineResult.latencyMs
      });

      const persistedQuestions = await questionRepository.insertQuestionsBatch(
        client,
        newBatch.id,
        pipelineResult.data.questions
      );

      return { batch: updatedBatch, questions: persistedQuestions };
    });

    return finalized;
  }

  const terminalBatch = await generationRepository.finalizeBatchTerminal(null, {
    batchId: newBatch.id,
    status: pipelineResult.status,
    errorCode: pipelineResult.errorCode || pipelineResult.status,
    inputTokens: pipelineResult.inputTokens,
    outputTokens: pipelineResult.outputTokens,
    latencyMs: pipelineResult.latencyMs
  });

  return {
    batch: terminalBatch,
    questions: [],
    warnings: pipelineResult.data?.warnings || (pipelineResult.message ? [pipelineResult.message] : [])
  };
}

export async function listGenerations(userId, query) {
  return generationRepository.listBatches({ userId, ...query });
}

export async function getGenerationById(userId, batchId) {
  const batch = await generationRepository.findBatchById(batchId, userId);
  if (!batch) {
    throw new ApiError(404, 'Generation batch not found or access denied.');
  }
  return batch;
}

export async function getGenerationQuestions(userId, batchId) {
  const batch = await generationRepository.findBatchById(batchId, userId);
  if (!batch) {
    throw new ApiError(404, 'Generation batch not found or access denied.');
  }
  const questions = await questionRepository.listQuestionsByBatchId(batchId, userId);
  return { batch, questions };
}
