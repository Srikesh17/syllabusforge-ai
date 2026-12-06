import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as reviewService from '../services/review.service.js';
import * as reviewDraftService from '../services/reviewDraft.service.js';
import * as issueDispositionService from '../services/issueDisposition.service.js';

export const listQueue = asyncHandler(async (req, res) => {
  const data = await reviewService.getReviewQueue(req.user.id, req.query);
  return ApiResponse.success(res, data);
});

export const getDetail = asyncHandler(async (req, res) => {
  const data = await reviewService.getReviewDetail(req.user.id, req.params.questionId);
  return ApiResponse.success(res, data);
});

export const start = asyncHandler(async (req, res) => {
  const reviewState = await reviewService.startReview(req.user.id, req.params.questionId);
  return ApiResponse.success(res, { reviewState });
});

export const commitRevision = asyncHandler(async (req, res) => {
  const result = await reviewService.commitHumanRevision(
    req.user.id,
    req.params.questionId,
    req.body
  );
  return ApiResponse.created(res, result, 'Human revision committed.');
});

export const getDraft = asyncHandler(async (req, res) => {
  const draft = await reviewDraftService.getDraft(req.user.id, req.params.questionId);
  return ApiResponse.success(res, { draft });
});

export const saveDraft = asyncHandler(async (req, res) => {
  const draft = await reviewDraftService.saveDraft(
    req.user.id,
    req.params.questionId,
    req.body
  );
  return ApiResponse.success(res, { draft });
});

export const discardDraft = asyncHandler(async (req, res) => {
  const result = await reviewDraftService.discardDraft(req.user.id, req.params.questionId);
  return ApiResponse.success(res, result);
});

export const approve = asyncHandler(async (req, res) => {
  const result = await reviewService.approveQuestion(
    req.user.id,
    req.params.questionId,
    req.body
  );
  return ApiResponse.success(res, result, 200, 'Question approved.');
});

export const reject = asyncHandler(async (req, res) => {
  const result = await reviewService.rejectQuestion(
    req.user.id,
    req.params.questionId,
    req.body
  );
  return ApiResponse.success(res, result, 200, 'Question rejected.');
});

export const requestChanges = asyncHandler(async (req, res) => {
  const result = await reviewService.requestChanges(
    req.user.id,
    req.params.questionId,
    req.body
  );
  return ApiResponse.success(res, result, 200, 'Changes requested.');
});

export const reopen = asyncHandler(async (req, res) => {
  const result = await reviewService.reopenReview(
    req.user.id,
    req.params.questionId,
    req.body
  );
  return ApiResponse.success(res, result, 200, 'Review reopened.');
});

export const bulkAction = asyncHandler(async (req, res) => {
  const result = await reviewService.bulkReviewAction(req.user.id, req.body);
  return ApiResponse.success(res, result);
});

export const updateIssueDisposition = asyncHandler(async (req, res) => {
  const disposition = await issueDispositionService.updateIssueDisposition(
    req.user.id,
    req.params.issueId,
    req.body
  );
  return ApiResponse.success(res, { disposition });
});
