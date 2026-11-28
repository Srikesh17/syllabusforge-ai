import * as activityRepository from '../repositories/activity.repository.js';

export async function logActivity(userId, eventType, entityType = null, entityId = null, metadata = {}) {
  try {
    return await activityRepository.recordActivity({
      userId,
      eventType,
      entityType,
      entityId,
      metadata
    });
  } catch (err) {
    console.error('Failed to log activity', err);
    return null;
  }
}

export async function getUserActivity(userId, limit = 10) {
  return activityRepository.listRecentActivity(userId, limit);
}
