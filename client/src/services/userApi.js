import { apiClient } from './apiClient.js';

export const userApi = {
  async getProfile() {
    return apiClient('/users/me');
  },

  async updateProfile(data) {
    return apiClient('/users/me', {
      method: 'PATCH',
      body: data
    });
  }
};
