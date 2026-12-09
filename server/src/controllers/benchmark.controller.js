import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as productivityService from '../services/productivity.service.js';

export const create = asyncHandler(async (req, res) => {
  const benchmark = await productivityService.createBenchmarkSession(req.user.id, req.body);
  return ApiResponse.created(res, { benchmark });
});

export const list = asyncHandler(async (req, res) => {
  const benchmarks = await productivityService.listBenchmarkSessions(req.user.id);
  return ApiResponse.success(res, { benchmarks });
});

export const getById = asyncHandler(async (req, res) => {
  const benchmark = await productivityService.getBenchmarkSession(req.user.id, req.params.benchmarkId);
  return ApiResponse.success(res, { benchmark });
});

export const start = asyncHandler(async (req, res) => {
  const benchmark = await productivityService.startBenchmarkSession(req.user.id, req.params.benchmarkId);
  return ApiResponse.success(res, { benchmark });
});

export const finish = asyncHandler(async (req, res) => {
  const benchmark = await productivityService.finishBenchmarkSession(req.user.id, req.params.benchmarkId, req.body);
  return ApiResponse.success(res, { benchmark });
});

export const comparison = asyncHandler(async (req, res) => {
  const data = await productivityService.compareBenchmarks(req.user.id);
  return ApiResponse.success(res, data);
});
