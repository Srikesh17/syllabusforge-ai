import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as reportService from '../services/report.service.js';

export const generate = asyncHandler(async (req, res) => {
  const report = await reportService.generateWeeklyReport(req.user.id, req.body || {});
  return ApiResponse.created(res, { report });
});

export const list = asyncHandler(async (req, res) => {
  const reports = await reportService.listWeeklyReports(req.user.id);
  return ApiResponse.success(res, { reports });
});

export const getById = asyncHandler(async (req, res) => {
  const report = await reportService.getWeeklyReport(req.user.id, req.params.reportId);
  return ApiResponse.success(res, { report });
});

export const exportReport = asyncHandler(async (req, res) => {
  const format = req.query.format === 'csv' ? 'csv' : 'json';
  const { contentType, filename, buffer } = await reportService.exportWeeklyReport(
    req.user.id,
    req.params.reportId,
    format
  );
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(buffer);
});
