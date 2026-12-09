import crypto from 'node:crypto';
import { automationConfig } from '../config/automation.js';
import { ApiError } from '../utils/ApiError.js';
import { computeNextRunAt } from '../utils/scheduleCalculator.js';
import * as documentRepository from '../repositories/document.repository.js';
import * as automationRepository from '../repositories/automation.repository.js';
import * as automationRunRepository from '../repositories/automationRun.repository.js';
import { triggerN8nWorkflow } from './n8n.service.js';
import { recordProductEvent } from './telemetry.service.js';

export async function createAutomation(userId, payload) {
  if (payload.sourceDocumentId) {
    const doc = await documentRepository.findDocumentById(payload.sourceDocumentId, userId);
    if (!doc) {
      throw new ApiError(404, 'Source document not found or access denied.');
    }
  }

  const nextRunAt =
    payload.scheduleConfiguration?.frequency && payload.scheduleConfiguration.frequency !== 'manual'
      ? computeNextRunAt(payload.scheduleConfiguration)
      : null;

  return automationRepository.createAutomationConfig(userId, {
    ...payload,
    status: 'paused',
    nextRunAt
  });
}

export async function listAutomations(userId) {
  return automationRepository.listAutomationConfigs(userId);
}

export async function getAutomation(userId, automationId) {
  const row = await automationRepository.findAutomationConfigById(automationId, userId);
  if (!row) {
    throw new ApiError(404, 'Automation configuration not found or access denied.');
  }
  return row;
}

export async function updateAutomation(userId, automationId, updates) {
  const existing = await getAutomation(userId, automationId);
  if (updates.sourceDocumentId) {
    const doc = await documentRepository.findDocumentById(updates.sourceDocumentId, userId);
    if (!doc) {
      throw new ApiError(404, 'Source document not found or access denied.');
    }
  }
  const nextSchedule = updates.scheduleConfiguration || existing.schedule_configuration;
  const nextRunAt =
    nextSchedule?.frequency && nextSchedule.frequency !== 'manual'
      ? computeNextRunAt(nextSchedule)
      : null;

  return automationRepository.updateAutomationConfig(automationId, userId, {
    ...updates,
    nextRunAt
  });
}

export async function setAutomationStatus(userId, automationId, status) {
  const existing = await getAutomation(userId, automationId);
  const nextRunAt =
    status === 'enabled' &&
    existing.schedule_configuration?.frequency &&
    existing.schedule_configuration.frequency !== 'manual'
      ? computeNextRunAt(existing.schedule_configuration)
      : existing.next_run_at;

  return automationRepository.updateAutomationConfig(automationId, userId, {
    status,
    nextRunAt
  });
}

export async function triggerManualRun(userId, automationId, requestId) {
  const config = await getAutomation(userId, automationId);
  const reqId = requestId || crypto.randomUUID();

  const existingRun = await automationRunRepository.findRunByRequestId(reqId);
  if (existingRun) {
    if (existingRun.automation_config_id !== automationId || existingRun.user_id !== userId) {
      throw new ApiError(409, 'Idempotency key conflict with another automation.', 'IDEMPOTENCY_CONFLICT');
    }
    return { run: existingRun, deduplicated: true };
  }

  const [dailyCount, activeCount] = await Promise.all([
    automationRunRepository.countDailyRuns(userId),
    automationRunRepository.countActiveRuns(userId)
  ]);

  if (dailyCount >= automationConfig.dailyRunLimit) {
    throw new ApiError(429, `Daily automation run limit (${automationConfig.dailyRunLimit}) reached.`);
  }
  if (activeCount >= automationConfig.maxConcurrentRuns) {
    throw new ApiError(429, 'Maximum concurrent automation runs reached.');
  }

  const run = await automationRunRepository.createRun({
    automationConfigId: config.id,
    userId,
    requestId: reqId,
    triggerType: 'manual',
    status: 'queued'
  });

  await recordProductEvent({
    eventKey: `automation_started:${run.id}`,
    userId,
    eventType: 'automation_started',
    entityType: 'automation_run',
    entityId: run.id,
    eventSource: 'automation',
    metadata: { automationConfigId: config.id, triggerType: 'manual' }
  });

  try {
    const n8nRes = await triggerN8nWorkflow({
      runId: run.id,
      automationConfigId: config.id,
      workflowType: config.workflow_type
    });
    if (n8nRes.triggered) {
      const updated = await automationRunRepository.updateRun(run.id, {
        status: 'running',
        externalExecutionId: n8nRes.externalExecutionId || null
      });
      return { run: updated, deduplicated: false };
    }
  } catch (err) {
    await automationRunRepository.updateRun(run.id, {
      status: 'failed',
      errorCategory: 'n8n_trigger_failed',
      completedAt: new Date().toISOString()
    });
    throw new ApiError(502, `Failed to trigger n8n workflow: ${err.message}`);
  }

  return { run, deduplicated: false };
}

export async function listRuns(userId, filters) {
  return automationRunRepository.listRuns(userId, filters);
}

export async function getRunDetail(userId, runId) {
  const run = await automationRunRepository.findRunById(runId, userId);
  if (!run) {
    throw new ApiError(404, 'Automation run not found or access denied.');
  }
  const steps = await automationRunRepository.listRunSteps(runId);
  return { run, steps };
}

export async function cancelRun(userId, runId) {
  const run = await automationRunRepository.findRunById(runId, userId);
  if (!run) {
    throw new ApiError(404, 'Automation run not found or access denied.');
  }
  if (['completed', 'partially_completed', 'failed', 'cancelled'].includes(run.status)) {
    return run;
  }
  return automationRunRepository.updateRun(runId, {
    status: 'cancelled',
    completedAt: new Date().toISOString()
  });
}
