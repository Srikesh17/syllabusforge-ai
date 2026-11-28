import { apiClient } from './apiClient.js';

export const dashboardApi = {
  async getOverview() {
    return apiClient('/dashboard/overview');
  },

  async getRecentDocuments() {
    return apiClient('/dashboard/recent-documents');
  },

  async getActivity() {
    return apiClient('/dashboard/activity');
  }
};
