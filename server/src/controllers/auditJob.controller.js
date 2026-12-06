import * as auditService from '../services/audit.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function getJob(req, res, next) {
  try {
    const job = await auditService.getAuditJob(req.user.id, req.params.jobId);
    return ApiResponse.success(res, job);
  } catch (err) {
    next(err);
  }
}

export async function retryJob(req, res, next) {
  try {
    const result = await auditService.retryAuditJob(req.user.id, req.params.jobId);
    return ApiResponse.success(res, result, 201, 'Audit retry processed.');
  } catch (err) {
    next(err);
  }
}
