import * as questionService from '../services/question.service.js';
import * as revisionService from '../services/questionRevision.service.js';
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

export async function listRevisions(req, res, next) {
  try {
    const result = await revisionService.listRevisions(req.user.id, req.params.questionId);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getRevision(req, res, next) {
  try {
    const revision = await revisionService.getRevisionById(
      req.user.id,
      req.params.questionId,
      req.params.revisionId
    );
    return ApiResponse.success(res, revision);
  } catch (err) {
    next(err);
  }
}

export async function selectActiveRevision(req, res, next) {
  try {
    const updated = await revisionService.selectActiveRevision(
      req.user.id,
      req.params.questionId,
      req.body
    );
    return ApiResponse.success(res, updated, 200, 'Active revision updated.');
  } catch (err) {
    next(err);
  }
}

export async function compareRevisions(req, res, next) {
  try {
    const { baseRevisionId, targetRevisionId } = req.query;
    const result = await revisionService.compareRevisions(
      req.user.id,
      req.params.questionId,
      baseRevisionId,
      targetRevisionId
    );
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}
