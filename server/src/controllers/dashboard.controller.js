import * as dashboardService from '../services/dashboard.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function getOverview(req, res, next) {
  try {
    const data = await dashboardService.getOverview(req.user.id);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
}

export async function getRecentDocuments(req, res, next) {
  try {
    const docs = await dashboardService.getRecentDocuments(req.user.id);
    return ApiResponse.success(res, docs);
  } catch (err) {
    next(err);
  }
}

export async function getActivity(req, res, next) {
  try {
    const activity = await dashboardService.getRecentActivity(req.user.id);
    return ApiResponse.success(res, activity);
  } catch (err) {
    next(err);
  }
}
