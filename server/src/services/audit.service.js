import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { withTransaction } from '../config/db.js';
import { isGeminiConfigured } from '../config/gemini.js';
import { ApiError } from '../utils/ApiError.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as revisionRepository from '../repositories/questionRevision.repository.js';
import * as generationRepository from '../repositories/generation.repository.js';
import * as auditJobRepository from '../repositories/auditJob.repository.js';
import * as auditRepository from '../repositories/audit.repository.js';
import * as auditIssueRepository from '../repositories/auditIssue.repository.js';
import * as aiUsageService from './aiUsage.service.js';
import { runCriticEvaluation } from './critic.service.js';
import { logActivity } from './activity.service.js';

let bypassAuditProviderCheck = false;

export function setBypassAuditProviderCheck(val) {
  bypassAuditProviderCheck = Boolean(val);
}

async function checkAuditQuotas(userId) {
  const dailyCount = await auditJobRepository.countDailyUserAudits(userId);
  if (dailyCount >= env.CRITIC_DAILY_AUDIT_LIMIT) {
    throw new ApiError(429, `Daily audit limit of ${env.CRITIC_DAILY_AUDIT_LIMIT} reached.`, 'DAILY_AUDIT_QUOTA_EXCEEDED');
  }
  const activeCount = await auditJobRepository.countActiveAuditJobs(userId);
  if (activeCount >= env.CRITIC_MAX_CONCURRENT_JOBS) {
    throw new ApiError(429, 'Concurrent audit job limit reached. Please wait.', 'CONCURRENT_AUDIT_LIMIT');
  }
  const globalTokens = await generationRepository.getGlobalDailyTokens();
  if (globalTokens >= env.AI_GLOBAL_DAILY_TOKEN_LIMIT) {
    throw new ApiError(503, 'Daily AI token capacity reached.', 'GLOBAL_QUOTA_EXCEEDED');
  }
}

export async function executeAuditForRevision(userId, revision, requestId, triggerType = 'manual') {
  if (!isGeminiConfigured() && !bypassAuditProviderCheck) {
    throw new ApiError(503, 'AI auditing provider is not configured.', 'AI_PROVIDER_UNCONFIGURED');
  }

  const existingJob = await auditJobRepository.findJobByRequestId(userId, requestId);
  if (existingJob) {
    let report = null;
    let issues = [];
    if (existingJob.status === 'completed') {
      const fullJob = await auditJobRepository.findJobById(existingJob.id, userId);
      if (fullJob?.audit_report_id) {
        report = await auditRepository.findAuditReportById(fullJob.audit_report_id, userId);
        issues = await auditIssueRepository.listIssuesByReportId(fullJob.audit_report_id);
      }
    }
    return { job: existingJob, report, issues, deduplicated: true };
  }

  await checkAuditQuotas(userId);

  const job = await auditJobRepository.createAuditJob(null, {
    userId,
    questionRevisionId: revision.id,
    requestId,
    triggerType,
    status: 'processing'
  });

  const criticResult = await runCriticEvaluation({
    questionSnapshot: revision.content_snapshot,
    sections: revision.source_sections || [],
    generationConfig: revision.configuration || {}
  });

  await aiUsageService.recordTokenUsage(
    userId,
    criticResult.inputTokens,
    criticResult.outputTokens
  );

  if (!criticResult.ok) {
    const failedJob = await auditJobRepository.markJobFailed(null, job.id, criticResult.errorCode || 'provider_error');
    await logActivity(userId, 'audit_failed', 'audit_job', job.id, {
      questionId: revision.question_id,
      errorCode: criticResult.errorCode
    });
    return { job: failedJob, report: null, issues: [], error: criticResult.message };
  }

  const finalized = await withTransaction(async (client) => {
    const completedJob = await auditJobRepository.markJobCompleted(client, job.id);
    if (!completedJob) {
      return null;
    }

    const report = await auditRepository.createAuditReport(client, {
      auditJobId: job.id,
      questionRevisionId: revision.id,
      overallScore: criticResult.data.overallScore,
      qualityOutcome: criticResult.data.qualityOutcome,
      dimensionScores: criticResult.data.dimensions,
      answerAssessment: criticResult.data.answerAssessment,
      summary: criticResult.data.summary,
      uncertainties: criticResult.data.uncertainties,
      suggestedDifficulty: criticResult.data.suggestedDifficulty,
      suggestedBloomLevel: criticResult.data.suggestedBloomLevel,
      rubricVersion: criticResult.data.rubricVersion,
      scoringPolicyVersion: criticResult.data.scoringPolicyVersion,
      criticModel: criticResult.criticModel,
      promptVersion: criticResult.promptVersion,
      inputTokens: criticResult.inputTokens,
      outputTokens: criticResult.outputTokens,
      latencyMs: criticResult.latencyMs
    });

    const issues = await auditIssueRepository.insertAuditIssues(
      client,
      report.id,
      criticResult.data.issues
    );

    return { job: completedJob, report, issues };
  });

  await logActivity(userId, 'audit_completed', 'audit_report', finalized?.report?.id || job.id, {
    questionId: revision.question_id,
    qualityOutcome: criticResult.data.qualityOutcome,
    overallScore: criticResult.data.overallScore
  });

  return finalized;
}

export async function auditQuestion(userId, questionId, { revisionId, requestId, triggerType = 'manual' }) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const targetRevisionId = revisionId || question.active_revision_id;
  if (!targetRevisionId) {
    throw new ApiError(400, 'Question revision not found.');
  }

  const revision = await revisionRepository.findRevisionById(targetRevisionId, userId);
  if (!revision || revision.question_id !== questionId) {
    throw new ApiError(404, 'Question revision not found or access denied.');
  }

  return executeAuditForRevision(userId, revision, requestId, triggerType);
}

export async function auditBatch(userId, batchId, { requestId, triggerType = 'manual' }) {
  const batch = await generationRepository.findBatchById(batchId, userId);
  if (!batch) {
    throw new ApiError(404, 'Generation batch not found or access denied.');
  }

  const questions = await questionRepository.listQuestionsByBatchId(batchId, userId);
  const results = [];
  let auditedCount = 0;
  let skippedCount = 0;

  for (const q of questions) {
    if (!q.active_revision_id) {
      skippedCount++;
      results.push({ questionId: q.id, skipped: true, reason: 'No active revision' });
      continue;
    }

    if (triggerType === 'automatic' && q.latest_audit_report_id) {
      skippedCount++;
      results.push({ questionId: q.id, skipped: true, reason: 'Already audited' });
      continue;
    }

    const itemRequestId = crypto.createHash('sha256')
      .update(`${requestId}:${q.active_revision_id}`)
      .digest('hex')
      .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-4$3-8$4-$5')
      .slice(0, 36);

    const formattedUuid = `${itemRequestId.slice(0, 8)}-${itemRequestId.slice(9, 13)}-4${itemRequestId.slice(15, 18)}-8${itemRequestId.slice(20, 23)}-${itemRequestId.slice(24, 36)}`;

    try {
      const revision = await revisionRepository.findRevisionById(q.active_revision_id, userId);
      const res = await executeAuditForRevision(userId, revision, formattedUuid, triggerType);
      auditedCount++;
      results.push({
        questionId: q.id,
        revisionId: q.active_revision_id,
        jobId: res.job?.id,
        status: res.job?.status,
        qualityOutcome: res.report?.quality_outcome || null
      });
    } catch (err) {
      skippedCount++;
      results.push({ questionId: q.id, skipped: true, reason: err.message });
    }
  }

  return {
    batchId,
    auditedCount,
    skippedCount,
    results
  };
}

export async function retryAuditJob(userId, jobId) {
  const existing = await auditJobRepository.findJobById(jobId, userId);
  if (!existing) {
    throw new ApiError(404, 'Audit job not found or access denied.');
  }

  if (existing.status !== 'failed') {
    throw new ApiError(400, 'Only failed audit jobs can be retried.', 'INVALID_RETRY_STATE');
  }

  const revision = await revisionRepository.findRevisionById(existing.question_revision_id, userId);
  if (!revision) {
    throw new ApiError(404, 'Associated question revision not found.');
  }

  return executeAuditForRevision(userId, revision, crypto.randomUUID(), 'manual');
}

export async function getAuditJob(userId, jobId) {
  const job = await auditJobRepository.findJobById(jobId, userId);
  if (!job) {
    throw new ApiError(404, 'Audit job not found or access denied.');
  }
  return job;
}

export async function getQuestionAudits(userId, questionId, query) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }
  return auditRepository.listAuditsByQuestionId(questionId, userId, query);
}

export async function getAuditReport(userId, auditId) {
  const report = await auditRepository.findAuditReportById(auditId, userId);
  if (!report) {
    throw new ApiError(404, 'Audit report not found or access denied.');
  }
  const issues = await auditIssueRepository.listIssuesByReportId(auditId);
  return { report, issues };
}

export async function listAuditWorkspace(userId, query) {
  return auditRepository.listAuditWorkspace({ userId, ...query });
}
