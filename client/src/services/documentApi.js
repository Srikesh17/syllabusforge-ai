import { apiClient } from './apiClient.js';

export const documentApi = {
  async list(query = {}) {
    return apiClient('/documents', { params: query });
  },

  async getById(id) {
    return apiClient(`/documents/${id}`);
  },

  async create(data) {
    return apiClient('/documents', {
      method: 'POST',
      body: data
    });
  },

  async update(id, data) {
    return apiClient(`/documents/${id}`, {
      method: 'PATCH',
      body: data
    });
  },

  async delete(id) {
    return apiClient(`/documents/${id}`, {
      method: 'DELETE'
    });
  },

  async duplicate(id) {
    return apiClient(`/documents/${id}/duplicate`, {
      method: 'POST'
    });
  }
};
