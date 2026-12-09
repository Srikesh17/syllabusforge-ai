import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as automationService from '../services/automation.service.js';
import * as automationExecutionService from '../services/automationExecution.service.js';

export const create = asyncHandler(async (req, res) => {
  const automation = await automationService.createAutomation(req.user.id, req.body);
  return ApiResponse.created(res, { automation });
});

export const list = asyncHandler(async (req, res) => {
  const automations = await automationService.listAutomations(req.user.id);
  return ApiResponse.success(res, { automations });
});

export const getById = asyncHandler(async (req, res) => {
  const automation = await automationService.getAutomation(req.user.id, req.params.automationId);
  return ApiResponse.success(res, { automation });
});

export const update = asyncHandler(async (req, res) => {
  const automation = await automationService.updateAutomation(req.user.id, req.params.automationId, req.body);
  return ApiResponse.success(res, { automation });
});

export const enable = asyncHandler(async (req, res) => {
  const automation = await automationService.setAutomationStatus(req.user.id, req.params.automationId, 'enabled');
  return ApiResponse.success(res, { automation });
});

export const pause = asyncHandler(async (req, res) => {
  const automation = await automationService.setAutomationStatus(req.user.id, req.params.automationId, 'paused');
  return ApiResponse.success(res, { automation });
});

export const archive = asyncHandler(async (req, res) => {
  const automation = await automationService.setAutomationStatus(req.user.id, req.params.automationId, 'archived');
  return ApiResponse.success(res, { automation });
});

export const trigger = asyncHandler(async (req, res) => {
  const result = await automationService.triggerManualRun(req.user.id, req.params.automationId, req.body.requestId);
  return ApiResponse.success(res, result, 202, 'Automation run triggered.');
});

export const listRuns = asyncHandler(async (req, res) => {
  const data = await automationService.listRuns(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const getRun = asyncHandler(async (req, res) => {
  const detail = await automationService.getRunDetail(req.user.id, req.params.runId);
  return ApiResponse.success(res, detail);
});

export const cancelRun = asyncHandler(async (req, res) => {
  const run = await automationService.cancelRun(req.user.id, req.params.runId);
  return ApiResponse.success(res, { run });
});

export const internalClaimDue = asyncHandler(async (req, res) => {
  const runs = await automationExecutionService.claimDueScheduledRuns();
  return ApiResponse.success(res, { runs });
});

export const internalGetContext = asyncHandler(async (req, res) => {
  const run = await automationExecutionService.getRunContextForService(req.params.runId);
  return ApiResponse.success(res, { run });
});

export const internalGenerate = asyncHandler(async (req, res) => {
  const result = await automationExecutionService.executeGenerateStep(req.params.runId);
  return ApiResponse.success(res, result);
});

export const internalAudit = asyncHandler(async (req, res) => {
  const result = await automationExecutionService.executeAuditStep(req.params.runId);
  return ApiResponse.success(res, result);
});

export const internalRegenerate = asyncHandler(async (req, res) => {
  const result = await automationExecutionService.executeRegenerateStep(req.params.runId);
  return ApiResponse.success(res, result);
});

export const internalComplete = asyncHandler(async (req, res) => {
  const run = await automationExecutionService.completeRun(req.params.runId, req.body || {});
  return ApiResponse.success(res, { run });
});

export const internalFail = asyncHandler(async (req, res) => {
  const run = await automationExecutionService.failRun(req.params.runId, req.body?.errorCategory);
  return ApiResponse.success(res, { run });
});

export const internalGenerateReports = asyncHandler(async (req, res) => {
  const reports = await automationExecutionService.generateDueWeeklyReports(req.body?.userIds || []);
  return ApiResponse.success(res, { reports });
});
