import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as exportService from '../services/export.service.js';

export const exportVersion = asyncHandler(async (req, res) => {
  const { exportRecord, buffer, fileName, mimeType } = await exportService.generateVersionExport(
    req.user.id,
    req.params.versionId,
    req.body
  );

  res.setHeader('Content-Type', mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.setHeader('Content-Length', String(buffer.length));
  res.setHeader('X-Export-Id', exportRecord.id);
  return res.status(200).send(buffer);
});

export const list = asyncHandler(async (req, res) => {
  const data = await exportService.listExports(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const getById = asyncHandler(async (req, res) => {
  const exportRecord = await exportService.getExportById(req.user.id, req.params.exportId);
  return ApiResponse.success(res, { export: exportRecord });
});
