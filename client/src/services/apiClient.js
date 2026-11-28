const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : 'http://localhost:3001/api';

function getCsrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)sf_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export async function apiClient(endpoint, { method = 'GET', body, params, headers = {} } = {}) {
  let url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  if (params) {
    const query = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    }
    const queryString = query.toString();
    if (queryString) {
      url += `${url.includes('?') ? '&' : '?'}${queryString}`;
    }
  }

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers
  };

  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (!safeMethods.includes(method.toUpperCase())) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      reqHeaders['x-csrf-token'] = csrfToken;
    }
  }

  const config = {
    method,
    headers: reqHeaders,
    credentials: 'include'
  };

  if (body !== undefined && !safeMethods.includes(method.toUpperCase())) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);

  let data = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.error?.message || data?.message || 'Request failed');
    error.status = response.status;
    error.code = data?.error?.code || 'API_ERROR';
    error.details = data?.error?.details || null;
    throw error;
  }

  return data?.data !== undefined ? data.data : data;
}
