import { apiClient, downloadFile } from './apiClient';

export const exportApi = {
  exportVersion: (versionId, { format, variant }) =>
    downloadFile(`/assessment-versions/${versionId}/export`, {
      method: 'POST',
      body: { format, variant }
    }),
  list: (params) => apiClient('/exports', { params }),
  getById: (exportId) => apiClient(`/exports/${exportId}`)
};
