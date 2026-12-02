import * as questionService from '../services/question.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function list(req, res, next) {
  try {
    const result = await questionService.listQuestions(req.user.id, req.query);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const question = await questionService.getQuestionById(req.user.id, req.params.id);
    return ApiResponse.success(res, question);
  } catch (err) {
    next(err);
  }
}
