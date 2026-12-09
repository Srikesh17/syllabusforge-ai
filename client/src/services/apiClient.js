const rawApiBase = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = rawApiBase
  ? `${rawApiBase.replace(/\/$/, '')}/api`
  : 'http://localhost:3001/api';

let inMemoryCsrfToken = null;

function getCsrfToken() {
  if (inMemoryCsrfToken) {
    return inMemoryCsrfToken;
  }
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

  if (data?.data?.csrfToken) {
    inMemoryCsrfToken = data.data.csrfToken;
  }
  if (endpoint.includes('/auth/logout')) {
    inMemoryCsrfToken = null;
  }

  return data?.data !== undefined ? data.data : data;
}

export async function downloadFile(endpoint, { method = 'POST', body } = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const reqHeaders = {
    'Content-Type': 'application/json'
  };
  const csrfToken = getCsrfToken();
  if (csrfToken) {
    reqHeaders['x-csrf-token'] = csrfToken;
  }

  const response = await fetch(url, {
    method,
    headers: reqHeaders,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (!response.ok) {
    let message = 'Download failed';
    try {
      const errData = await response.json();
      message = errData?.error?.message || errData?.message || message;
    } catch {
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match ? match[1] : 'assessment-export';
  const blob = await response.blob();
  const contentType = response.headers.get('content-type') || 'application/octet-stream';

  return { blob, filename, contentType };
}
