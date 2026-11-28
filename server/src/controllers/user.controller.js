import * as userService from '../services/user.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function getProfile(req, res, next) {
  try {
    const profile = await userService.getUserProfile(req.user.id);
    return ApiResponse.success(res, profile);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updated = await userService.updateUserProfile(req.user.id, req.body);
    return ApiResponse.success(res, updated, 200, 'Profile updated successfully.');
  } catch (err) {
    next(err);
  }
}
