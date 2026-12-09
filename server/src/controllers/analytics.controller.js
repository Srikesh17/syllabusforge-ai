import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as analyticsService from '../services/analytics.service.js';

export const overview = asyncHandler(async (req, res) => {
  const data = await analyticsService.getOverviewAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const generation = asyncHandler(async (req, res) => {
  const data = await analyticsService.getGenerationAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const audits = asyncHandler(async (req, res) => {
  const data = await analyticsService.getAuditAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const reviews = asyncHandler(async (req, res) => {
  const data = await analyticsService.getReviewAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const funnel = asyncHandler(async (req, res) => {
  const data = await analyticsService.getFunnelAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const coverage = asyncHandler(async (req, res) => {
  const data = await analyticsService.getCoverageAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const usage = asyncHandler(async (req, res) => {
  const data = await analyticsService.getUsageAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const productivity = asyncHandler(async (req, res) => {
  const data = await analyticsService.getProductivityAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const automations = asyncHandler(async (req, res) => {
  const data = await analyticsService.getAutomationAnalytics(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const exportData = asyncHandler(async (req, res) => {
  const { contentType, filename, buffer } = await analyticsService.exportAnalytics(req.user.id, req.query);
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(buffer);
});
