import * as regenerationService from '../services/regeneration.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function regenerate(req, res, next) {
  try {
    const result = await regenerationService.regenerateQuestion(
      req.user.id,
      req.params.questionId,
      req.body
    );
    return ApiResponse.success(res, result, 201, 'Question regeneration processed.');
  } catch (err) {
    next(err);
  }
}

export async function getStatus(req, res, next) {
  try {
    const attempt = await regenerationService.getRegenerationStatus(req.user.id, req.params.id);
    return ApiResponse.success(res, attempt);
  } catch (err) {
    next(err);
  }
}
