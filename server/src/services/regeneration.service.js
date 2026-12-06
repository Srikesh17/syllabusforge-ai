import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { withTransaction } from '../config/db.js';
import { isGeminiConfigured } from '../config/gemini.js';
import { PROMPT_VERSIONS } from '../prompts/promptVersions.js';
import { ApiError } from '../utils/ApiError.js';
import { buildRegenerationPrompt } from '../utils/auditPromptBuilder.js';
import { generateStructuredAssessment } from './gemini.service.js';
import { validateGeneratedAssessment } from './generationValidation.service.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as revisionRepository from '../repositories/questionRevision.repository.js';
import * as auditRepository from '../repositories/audit.repository.js';
import * as auditIssueRepository from '../repositories/auditIssue.repository.js';
import * as regenerationRepository from '../repositories/regeneration.repository.js';
import * as generationRepository from '../repositories/generation.repository.js';
import * as aiUsageService from './aiUsage.service.js';
import { executeAuditForRevision } from './audit.service.js';
import { logActivity } from './activity.service.js';

let bypassRegenProviderCheck = false;

export function setBypassRegenProviderCheck(val) {
  bypassRegenProviderCheck = Boolean(val);
}

export async function regenerateQuestion(userId, questionId, { revisionId, auditReportId, requestId }) {
  if (!isGeminiConfigured() && !bypassRegenProviderCheck) {
    throw new ApiError(503, 'AI regeneration provider is not configured.', 'AI_PROVIDER_UNCONFIGURED');
  }

  const existingAttempt = await regenerationRepository.findAttemptByRequestId(userId, requestId);
  if (existingAttempt) {
    return { attempt: existingAttempt, deduplicated: true };
  }

  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const sourceRevision = await revisionRepository.findRevisionById(revisionId, userId);
  if (!sourceRevision || sourceRevision.question_id !== questionId) {
    throw new ApiError(404, 'Source question revision not found.');
  }

  const auditReport = await auditRepository.findAuditReportById(auditReportId, userId);
  if (!auditReport || auditReport.question_revision_id !== revisionId) {
    throw new ApiError(400, 'Audit report does not match the specified question revision.', 'AUDIT_REVISION_MISMATCH');
  }

  const questionRegenCount = await regenerationRepository.countQuestionRegenerations(questionId);
  if (questionRegenCount >= env.REGENERATION_MAX_ATTEMPTS) {
    throw new ApiError(
      429,
      `Maximum regeneration limit of ${env.REGENERATION_MAX_ATTEMPTS} attempts per question reached.`,
      'REGENERATION_LIMIT_EXCEEDED'
    );
  }

  const dailyUserRegen = await regenerationRepository.countDailyUserRegenerations(userId);
  if (dailyUserRegen >= env.REGENERATION_DAILY_LIMIT) {
    throw new ApiError(
      429,
      `Daily regeneration limit of ${env.REGENERATION_DAILY_LIMIT} reached.`,
      'DAILY_REGENERATION_LIMIT'
    );
  }

  const globalTokens = await generationRepository.getGlobalDailyTokens();
  if (globalTokens >= env.AI_GLOBAL_DAILY_TOKEN_LIMIT) {
    throw new ApiError(503, 'Daily AI token budget reached.', 'GLOBAL_QUOTA_EXCEEDED');
  }

  const issues = await auditIssueRepository.listIssuesByReportId(auditReportId);
  const sections = sourceRevision.source_sections || [];
  const snap = sourceRevision.content_snapshot;

  const attempt = await regenerationRepository.createAttempt(null, {
    userId,
    questionId,
    sourceRevisionId: revisionId,
    sourceAuditReportId: auditReportId,
    requestId,
    modelName: env.GEMINI_MODEL,
    promptVersion: PROMPT_VERSIONS.REGENERATION
  });

  const { systemInstruction, userPrompt } = buildRegenerationPrompt({
    questionSnapshot: snap,
    auditReport,
    issues,
    sections,
    generationConfig: sourceRevision.configuration,
    assessmentTitle: sourceRevision.assessment_title
  });

  const genResult = await generateStructuredAssessment({ systemInstruction, userPrompt });

  await aiUsageService.recordTokenUsage(userId, genResult.inputTokens, genResult.outputTokens);

  if (!genResult.ok) {
    const failedAttempt = await regenerationRepository.finalizeAttemptFailed(null, {
      attemptId: attempt.id,
      errorCode: genResult.errorCategory,
      latencyMs: genResult.latencyMs
    });
    return { attempt: failedAttempt, newRevision: null, audit: null, error: genResult.message };
  }

  const validationConfig = {
    questionType: snap.questionType,
    questionCount: 1,
    difficulty: snap.difficulty,
    bloomLevel: snap.bloomLevel,
    programmingLanguage: snap.questionData?.language || null
  };

  const validation = validateGeneratedAssessment(genResult.rawText, validationConfig, sections);
  if (!validation.valid || validation.insufficientSource || validation.data.questions.length !== 1) {
    const failedAttempt = await regenerationRepository.finalizeAttemptFailed(null, {
      attemptId: attempt.id,
      errorCode: validation.errorCategory || 'invalid_regeneration',
      inputTokens: genResult.inputTokens,
      outputTokens: genResult.outputTokens,
      latencyMs: genResult.latencyMs
    });
    return {
      attempt: failedAttempt,
      newRevision: null,
      audit: null,
      error: 'Regenerated question failed validation.'
    };
  }

  const revisedQ = validation.data.questions[0];
  const revisedData =
    revisedQ.type === 'mcq'
      ? { options: revisedQ.options, correctOptionId: revisedQ.correctOptionId }
      : {
          language: revisedQ.language,
          buggyCode: revisedQ.buggyCode,
          expectedBehavior: revisedQ.expectedBehavior,
          bugDescription: revisedQ.bugDescription,
          correctedCode: revisedQ.correctedCode
        };

  const finalized = await withTransaction(async (client) => {
    const nextRevNum = await revisionRepository.getNextRevisionNumber(client, questionId);

    const newRev = await revisionRepository.createRevision(client, {
      questionId,
      revisionNumber: nextRevNum,
      parentRevisionId: revisionId,
      revisionOrigin: 'ai_regeneration',
      contentSnapshot: {
        questionType: revisedQ.type,
        questionText: revisedQ.question,
        difficulty: revisedQ.difficulty,
        bloomLevel: revisedQ.bloomLevel,
        topic: revisedQ.topic || snap.topic,
        tags: revisedQ.tags || snap.tags,
        questionData: revisedData,
        explanation: revisedQ.explanation,
        sourceEvidence: revisedQ.sourceEvidence
      }
    });

    const completedAttempt = await regenerationRepository.finalizeAttemptCompleted(client, {
      attemptId: attempt.id,
      resultRevisionId: newRev.id,
      inputTokens: genResult.inputTokens,
      outputTokens: genResult.outputTokens,
      latencyMs: genResult.latencyMs
    });

    return { attempt: completedAttempt, newRevision: newRev };
  });

  await logActivity(userId, 'question_regenerated', 'question_revision', finalized.newRevision.id, {
    questionId,
    revisionNumber: finalized.newRevision.revision_number
  });

  let auditResult = null;
  try {
    const fullRev = await revisionRepository.findRevisionById(finalized.newRevision.id, userId);
    auditResult = await executeAuditForRevision(userId, fullRev, crypto.randomUUID(), 'regeneration');
  } catch {
    auditResult = null;
  }

  return {
    attempt: finalized.attempt,
    newRevision: finalized.newRevision,
    audit: auditResult
  };
}

export async function getRegenerationStatus(userId, id) {
  const attempt = await regenerationRepository.findAttemptById(id, userId);
  if (!attempt) {
    throw new ApiError(404, 'Regeneration attempt not found or access denied.');
  }
  return attempt;
}
