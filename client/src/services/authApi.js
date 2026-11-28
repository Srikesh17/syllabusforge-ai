import { apiClient } from './apiClient.js';

export const authApi = {
  async register({ fullName, email, password }) {
    return apiClient('/auth/register', {
      method: 'POST',
      body: { fullName, email, password }
    });
  },

  async login({ email, password }) {
    return apiClient('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
  },

  async logout() {
    return apiClient('/auth/logout', {
      method: 'POST'
    });
  },

  async getMe() {
    return apiClient('/auth/me');
  }
};
