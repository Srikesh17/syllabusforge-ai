import crypto from 'node:crypto';
import { env } from '../config/env.js';
import * as auditService from './audit.service.js';

export async function triggerAutomaticBatchAudit(userId, batchId) {
  if (!env.AUTO_AUDIT_ENABLED) {
    return null;
  }

  try {
    return await auditService.auditBatch(userId, batchId, {
      requestId: crypto.randomUUID(),
      triggerType: 'automatic'
    });
  } catch {
    return null;
  }
}
