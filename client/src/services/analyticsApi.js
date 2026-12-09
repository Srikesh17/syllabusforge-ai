import { apiClient, downloadFile } from './apiClient';

export const analyticsApi = {
  getOverview: (params) => apiClient('/analytics/overview', { params }),
  getGeneration: (params) => apiClient('/analytics/generation', { params }),
  getAudits: (params) => apiClient('/analytics/audits', { params }),
  getReviews: (params) => apiClient('/analytics/reviews', { params }),
  getFunnel: (params) => apiClient('/analytics/funnel', { params }),
  getCoverage: (params) => apiClient('/analytics/coverage', { params }),
  getUsage: (params) => apiClient('/analytics/usage', { params }),
  getProductivity: (params) => apiClient('/analytics/productivity', { params }),
  getAutomations: (params) => apiClient('/analytics/automations', { params }),
  exportData: (params) => {
    const query = new URLSearchParams(params).toString();
    return downloadFile(`/analytics/export?${query}`, { method: 'GET' });
  }
};
