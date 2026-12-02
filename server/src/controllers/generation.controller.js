import * as generationService from '../services/generation.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function create(req, res, next) {
  try {
    const result = await generationService.createGeneration(req.user.id, req.body);
    return ApiResponse.success(res, result, 201, 'Assessment generation processed.');
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const result = await generationService.listGenerations(req.user.id, req.query);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const batch = await generationService.getGenerationById(req.user.id, req.params.id);
    return ApiResponse.success(res, batch);
  } catch (err) {
    next(err);
  }
}

export async function getQuestions(req, res, next) {
  try {
    const result = await generationService.getGenerationQuestions(req.user.id, req.params.id);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function retry(req, res, next) {
  try {
    const result = await generationService.retryGeneration(req.user.id, req.params.id);
    return ApiResponse.success(res, result, 201, 'Retry generation processed.');
  } catch (err) {
    next(err);
  }
}
