import { apiClient, downloadFile } from './apiClient';

export const reportApi = {
  listWeekly: () => apiClient('/reports/weekly'),
  generateWeekly: (payload = {}) =>
    apiClient('/reports/weekly/generate', { method: 'POST', body: payload }),
  getWeekly: (id) => apiClient(`/reports/weekly/${id}`),
  exportWeekly: (id, format = 'json') =>
    downloadFile(`/reports/weekly/${id}/export?format=${format}`, { method: 'GET' })
};
