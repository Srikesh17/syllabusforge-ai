import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as assessmentService from '../services/assessment.service.js';
import * as assessmentPublishingService from '../services/assessmentPublishing.service.js';
import * as assessmentProjectionService from '../services/assessmentProjection.service.js';

export const create = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.createAssessment(req.user.id, req.body);
  return ApiResponse.created(res, { assessment }, 'Assessment created.');
});

export const list = asyncHandler(async (req, res) => {
  const assessments = await assessmentService.listAssessments(req.user.id);
  return ApiResponse.success(res, { assessments });
});

export const getById = asyncHandler(async (req, res) => {
  const detail = await assessmentService.getAssessmentDetail(req.user.id, req.params.assessmentId);
  return ApiResponse.success(res, detail);
});

export const update = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.updateAssessment(
    req.user.id,
    req.params.assessmentId,
    req.body
  );
  return ApiResponse.success(res, { assessment }, 200, 'Assessment updated.');
});

export const remove = asyncHandler(async (req, res) => {
  const result = await assessmentService.deleteAssessment(req.user.id, req.params.assessmentId);
  return ApiResponse.success(res, result, 200, 'Assessment deleted.');
});

export const updateItems = asyncHandler(async (req, res) => {
  const detail = await assessmentService.updateAssessmentItems(
    req.user.id,
    req.params.assessmentId,
    req.body.items
  );
  return ApiResponse.success(res, detail, 200, 'Assessment items updated.');
});

export const publish = asyncHandler(async (req, res) => {
  const version = await assessmentPublishingService.publishAssessment(
    req.user.id,
    req.params.assessmentId
  );
  return ApiResponse.created(res, { version }, 'Assessment published.');
});

export const previewVersion = asyncHandler(async (req, res) => {
  const preview = await assessmentProjectionService.getVersionPreview(
    req.user.id,
    req.params.versionId,
    req.query.variant
  );
  return ApiResponse.success(res, { preview });
});
