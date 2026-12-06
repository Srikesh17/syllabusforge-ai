import * as auditService from '../services/audit.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function listWorkspace(req, res, next) {
  try {
    const result = await auditService.listAuditWorkspace(req.user.id, req.query);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getReport(req, res, next) {
  try {
    const result = await auditService.getAuditReport(req.user.id, req.params.auditId);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function startQuestionAudit(req, res, next) {
  try {
    const result = await auditService.auditQuestion(req.user.id, req.params.questionId, {
      ...req.body,
      triggerType: 'manual'
    });
    return ApiResponse.success(res, result, 201, 'Question audit processed.');
  } catch (err) {
    next(err);
  }
}

export async function getQuestionAudits(req, res, next) {
  try {
    const result = await auditService.getQuestionAudits(req.user.id, req.params.questionId, req.query);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function startBatchAudit(req, res, next) {
  try {
    const result = await auditService.auditBatch(req.user.id, req.params.batchId, {
      ...req.body,
      triggerType: 'manual'
    });
    return ApiResponse.success(res, result, 201, 'Batch audit processed.');
  } catch (err) {
    next(err);
  }
}
