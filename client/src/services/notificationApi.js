import { apiClient } from './apiClient';

export const notificationApi = {
  list: () => apiClient('/notifications'),
  markRead: (id) => apiClient(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiClient('/notifications/read-all', { method: 'POST' })
};
