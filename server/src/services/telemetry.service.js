import crypto from 'node:crypto';
import * as analyticsRepository from '../repositories/analytics.repository.js';
import * as activityRepository from '../repositories/activity.repository.js';

const ALLOWED_METADATA_KEYS = new Set([
  'batchId', 'questionId', 'revisionId', 'assessmentId', 'versionId',
  'exportId', 'format', 'variant', 'automationConfigId', 'automationRunId',
  'evaluationRunId', 'mode', 'status', 'questionCount', 'fileSizeBytes',
  'materialChange', 'overrideNonCritical', 'triggerType', 'title', 'reason'
]);

export function sanitizeTelemetryMetadata(metadata = {}) {
  const clean = {};
  for (const [k, v] of Object.entries(metadata || {})) {
    if (ALLOWED_METADATA_KEYS.has(k) && v !== undefined) {
      clean[k] = v;
    }
  }
  return clean;
}

export async function recordProductEvent({
  eventKey,
  userId,
  eventType,
  entityType = null,
  entityId = null,
  eventSource = 'server',
  metadata = {}
}) {
  const safeMeta = sanitizeTelemetryMetadata(metadata);
  const key = eventKey || `${eventType}:${userId}:${entityId || 'none'}:${crypto.randomUUID()}`;
  const event = await analyticsRepository.insertProductEvent({
    eventKey: key,
    userId,
    eventType,
    entityType,
    entityId,
    eventSource,
    metadata: safeMeta
  });

  try {
    await activityRepository.recordActivity({
      userId,
      eventType,
      entityType,
      entityId,
      metadata: safeMeta
    });
  } catch {
  }

  return event;
}
