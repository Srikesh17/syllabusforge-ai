import crypto from 'node:crypto';
import { ApiError } from '../utils/ApiError.js';
import { computeNextRunAt } from '../utils/scheduleCalculator.js';
import * as automationRepository from '../repositories/automation.repository.js';
import * as automationRunRepository from '../repositories/automationRun.repository.js';
import * as generationService from './generation.service.js';
import * as auditService from './audit.service.js';
import * as regenerationService from './regeneration.service.js';
import { notifyUser } from './notification.service.js';
import { recordProductEvent } from './telemetry.service.js';
import { generateWeeklyReport } from './report.service.js';

export async function claimDueScheduledRuns() {
  const dueConfigs = await automationRepository.listDueAutomationConfigs();
  const claimed = [];

  for (const cfg of dueConfigs) {
    const occurrence = cfg.next_run_at || new Date().toISOString();
    const reqId = `sched:${cfg.id}:${new Date(occurrence).toISOString()}`;
    const run = await automationRunRepository.createRun({
      automationConfigId: cfg.id,
      userId: cfg.user_id,
      requestId: reqId,
      scheduledOccurrenceAt: occurrence,
      triggerType: 'scheduled',
      status: 'running'
    });

    const nextRunAt = computeNextRunAt(cfg.schedule_configuration || {});
    await automationRepository.updateAutomationConfig(cfg.id, cfg.user_id, {
      lastRunAt: new Date().toISOString(),
      nextRunAt
    });

    if (run) {
      claimed.push(run);
    }
  }

  return claimed;
}

export async function getRunContextForService(runId) {
  const run = await automationRunRepository.findRunById(runId);
  if (!run) {
    throw new ApiError(404, 'Automation run not found.');
  }
  return run;
}

export async function executeGenerateStep(runId) {
  const run = await getRunContextForService(runId);
  if (run.status === 'cancelled') {
    throw new ApiError(409, 'Automation run has been cancelled.');
  }
  if (run.generation_batch_id) {
    return { batchId: run.generation_batch_id, deduplicated: true };
  }

  await automationRunRepository.updateRun(runId, { status: 'awaiting_generation' });
  await automationRunRepository.upsertRunStep({
    automationRunId: runId,
    stepKey: 'generate',
    status: 'running'
  });

  const cfg = run.generation_configuration || {};
  const result = await generationService.generateAssessment(run.user_id, {
    documentId: run.source_document_id,
    assessmentTitle: `${run.automation_name} (${new Date().toISOString().slice(0, 10)})`,
    questionType: cfg.questionType || 'mcq',
    questionCount: Math.min(Number(cfg.questionCount || 5), 20),
    difficulty: cfg.difficulty || 'medium',
    bloomLevel: cfg.bloomLevel || 'understand',
    requestId: `auto-gen:${runId}`
  });

  const batchId = result.batch?.id || null;
  await automationRunRepository.updateRun(runId, { generationBatchId: batchId });
  await automationRunRepository.upsertRunStep({
    automationRunId: runId,
    stepKey: 'generate',
    status: 'completed',
    relatedEntityId: batchId,
    safeResultSummary: { generatedCount: result.questions?.length || 0 }
  });

  return { batchId, questions: result.questions || [] };
}

export async function executeAuditStep(runId) {
  const run = await getRunContextForService(runId);
  if (!run.generation_batch_id) {
    throw new ApiError(400, 'Generation step must complete before auditing.');
  }

  await automationRunRepository.updateRun(runId, { status: 'awaiting_audit' });
  const batchDetail = await generationService.getGenerationBatchDetail(run.generation_batch_id, run.user_id);
  const questions = batchDetail.questions || [];

  let auditedCount = 0;
  for (const q of questions) {
    if (!q.latest_audit_report_id) {
      await auditService.auditQuestion(run.user_id, q.id, {
        revisionId: q.active_revision_id,
        requestId: `auto-audit:${runId}:${q.id}`
      });
    }
    auditedCount++;
  }

  await automationRunRepository.upsertRunStep({
    automationRunId: runId,
    stepKey: 'audit',
    status: 'completed',
    safeResultSummary: { auditedCount }
  });

  return { auditedCount };
}

export async function executeRegenerateStep(runId) {
  const run = await getRunContextForService(runId);
  if (!run.generation_batch_id) {
    return { regeneratedCount: 0 };
  }

  await automationRunRepository.updateRun(runId, { status: 'regenerating' });
  const batchDetail = await generationService.getGenerationBatchDetail(run.generation_batch_id, run.user_id);
  const questions = batchDetail.questions || [];

  let regeneratedCount = 0;
  for (const q of questions) {
    if (q.latest_quality_outcome === 'critical_issues' || q.latest_quality_outcome === 'needs_revision') {
      try {
        await regenerationService.regenerateQuestion(run.user_id, q.id, {
          requestId: `auto-regen:${runId}:${q.id}`,
          notes: 'Automated bounded regeneration from Critic findings.'
        });
        regeneratedCount++;
      } catch {
      }
    }
  }

  await automationRunRepository.upsertRunStep({
    automationRunId: runId,
    stepKey: 'regenerate',
    status: 'completed',
    safeResultSummary: { regeneratedCount }
  });

  return { regeneratedCount };
}

export async function completeRun(runId, summary = {}) {
  const run = await getRunContextForService(runId);
  if (['completed', 'partially_completed'].includes(run.status)) {
    return run;
  }

  const updated = await automationRunRepository.updateRun(runId, {
    status: 'awaiting_human_review',
    resultSummary: summary,
    completedAt: new Date().toISOString()
  });

  await notifyUser({
    userId: run.user_id,
    notificationType: 'questions_ready_for_review',
    title: 'Automation Ready for Human Review',
    message: `Workflow "${run.automation_name}" finished and queued questions for educator review.`,
    relatedEntityId: runId
  });

  await recordProductEvent({
    eventKey: `automation_completed:${runId}`,
    userId: run.user_id,
    eventType: 'automation_completed',
    entityType: 'automation_run',
    entityId: runId,
    eventSource: 'automation',
    metadata: { status: 'awaiting_human_review' }
  });

  return updated;
}

export async function failRun(runId, errorCategory = 'automation_error') {
  const run = await getRunContextForService(runId);
  const updated = await automationRunRepository.updateRun(runId, {
    status: 'failed',
    errorCategory,
    completedAt: new Date().toISOString()
  });

  await notifyUser({
    userId: run.user_id,
    notificationType: 'automation_failed',
    title: 'Automation Run Failed',
    message: `Workflow "${run.automation_name}" failed (${errorCategory}).`,
    relatedEntityId: runId
  });

  await recordProductEvent({
    eventKey: `automation_failed:${runId}`,
    userId: run.user_id,
    eventType: 'automation_failed',
    entityType: 'automation_run',
    entityId: runId,
    eventSource: 'automation'
  });

  return updated;
}

export async function generateDueWeeklyReports(userIds = []) {
  const reports = [];
  for (const userId of userIds) {
    const r = await generateWeeklyReport(userId);
    reports.push(r);
  }
  return reports;
}
