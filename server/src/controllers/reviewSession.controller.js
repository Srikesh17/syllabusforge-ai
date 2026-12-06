import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import * as reviewTelemetryService from '../services/reviewTelemetry.service.js';

export const startSession = asyncHandler(async (req, res) => {
  const session = await reviewTelemetryService.startReviewSession(
    req.user.id,
    req.params.questionId
  );
  return ApiResponse.created(res, { session });
});

export const heartbeat = asyncHandler(async (req, res) => {
  const session = await reviewTelemetryService.recordSessionHeartbeat(
    req.user.id,
    req.params.sessionId,
    req.body.elapsedSeconds
  );
  return ApiResponse.success(res, { session });
});

export const endSession = asyncHandler(async (req, res) => {
  const session = await reviewTelemetryService.endReviewSession(
    req.user.id,
    req.params.sessionId
  );
  return ApiResponse.success(res, { session });
});
