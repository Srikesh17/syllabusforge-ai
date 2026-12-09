import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as evaluationService from '../services/evaluation.service.js';
import * as promptComparisonService from '../services/promptComparison.service.js';

export const listDatasets = asyncHandler(async (req, res) => {
  const datasets = await evaluationService.listDatasets();
  return ApiResponse.success(res, { datasets });
});

export const getDataset = asyncHandler(async (req, res) => {
  const detail = await evaluationService.getDatasetDetail(req.params.datasetId);
  return ApiResponse.success(res, detail);
});

export const createRun = asyncHandler(async (req, res) => {
  const result = await evaluationService.startEvaluationRun(req.user.id, req.body);
  return ApiResponse.success(res, result, 202, 'Evaluation run accepted.');
});

export const listRuns = asyncHandler(async (req, res) => {
  const runs = await evaluationService.listEvaluationRuns();
  return ApiResponse.success(res, { runs });
});

export const getRun = asyncHandler(async (req, res) => {
  const detail = await evaluationService.getEvaluationRunDetail(req.params.runId);
  return ApiResponse.success(res, detail);
});

export const cancelRun = asyncHandler(async (req, res) => {
  const run = await evaluationService.cancelEvaluationRun(req.params.runId);
  return ApiResponse.success(res, { run });
});

export const exportRun = asyncHandler(async (req, res) => {
  const format = req.query.format === 'csv' ? 'csv' : 'json';
  const { contentType, filename, buffer } = await evaluationService.exportEvaluationRun(req.params.runId, format);
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(buffer);
});

export const compareRuns = asyncHandler(async (req, res) => {
  const comparison = await promptComparisonService.compareEvaluationRuns(req.query.runA, req.query.runB);
  return ApiResponse.success(res, { comparison });
});
