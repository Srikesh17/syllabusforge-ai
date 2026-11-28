import * as dashboardRepository from '../repositories/dashboard.repository.js';
import * as activityRepository from '../repositories/activity.repository.js';

export async function getOverview(userId) {
  return dashboardRepository.getOverview(userId);
}

export async function getRecentDocuments(userId, limit = 5) {
  return dashboardRepository.getRecentDocuments(userId, limit);
}

export async function getRecentActivity(userId, limit = 10) {
  return activityRepository.listRecentActivity(userId, limit);
}
