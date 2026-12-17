export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const TOKEN_KEY = 'vivek_admin_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function resolveAssetUrl(pathOrUrl) {
  if (!pathOrUrl) return '';
  if (
    pathOrUrl.startsWith('data:') ||
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://')
  ) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${API_BASE_URL}${normalized}`;
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers || {});
  const token = getAuthToken();

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Server Down. Please try again later.');
  }

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401 && !endpoint.startsWith('/api/auth/login')) {
    setAuthToken('');
    window.dispatchEvent(new CustomEvent('admin:unauthorized', { detail: payload.message || 'Not authorized' }));
  }

  if (!response.ok || payload.success === false) {
    if (response.status >= 502) {
      throw new Error('Server Down. Please try again later.');
    }
    throw new Error(payload.message || `Request failed with status ${response.status}`);
  }

  return payload;
}

export const api = {
  health: () => request('/api/health'),

  auth: {
    login: (credentials) =>
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    getProfile: () => request('/api/auth/profile'),
    updateProfile: (formData) =>
      request('/api/auth/profile', {
        method: 'PUT',
        body: formData,
      }),
  },

  dashboard: {
    getSummary: () => request('/api/dashboard/summary'),
    getReports: (params = {}) => {
      const qs = new URLSearchParams();
      if (params.startDate) qs.set('startDate', params.startDate);
      if (params.endDate) qs.set('endDate', params.endDate);
      const query = qs.toString();
      return request(`/api/dashboard/reports${query ? `?${query}` : ''}`);
    },
  },

  blogs: {
    list: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          qs.set(k, v);
        }
      });
      const query = qs.toString();
      return request(`/api/blogs${query ? `?${query}` : ''}`);
    },
    getBySlug: (slug) => request(`/api/blogs/${encodeURIComponent(slug)}`),
    create: (formData) =>
      request('/api/blogs', {
        method: 'POST',
        body: formData,
      }),
    update: (slug, formData) =>
      request(`/api/blogs/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        body: formData,
      }),
    remove: (slug) =>
      request(`/api/blogs/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      }),
  },

  services: {
    list: () => request('/api/services'),
    create: (formData) =>
      request('/api/services', {
        method: 'POST',
        body: formData,
      }),
    update: (id, formData) =>
      request(`/api/services/${id}`, {
        method: 'PUT',
        body: formData,
      }),
    remove: (id) =>
      request(`/api/services/${id}`, {
        method: 'DELETE',
      }),
  },

  projects: {
    list: (params = {}) => {
      const qs = new URLSearchParams();
      if (params.category && params.category !== 'All') qs.set('category', params.category);
      if (params.search && params.search.trim()) qs.set('search', params.search.trim());
      const query = qs.toString();
      return request(`/api/projects${query ? `?${query}` : ''}`);
    },
    create: (formData) =>
      request('/api/projects', {
        method: 'POST',
        body: formData,
      }),
    update: (id, formData) =>
      request(`/api/projects/${id}`, {
        method: 'PUT',
        body: formData,
      }),
    remove: (id) =>
      request(`/api/projects/${id}`, {
        method: 'DELETE',
      }),
  },

  demos: {
    list: (status) =>
      request(`/api/demos${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`),
    create: (data) =>
      request('/api/demos', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateStatus: (id, status) =>
      request(`/api/demos/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    remove: (id) =>
      request(`/api/demos/${id}`, {
        method: 'DELETE',
      }),
  },

  contacts: {
    list: (status) =>
      request(`/api/contacts${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`),
    updateStatus: (id, status) =>
      request(`/api/contacts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    remove: (id) =>
      request(`/api/contacts/${id}`, {
        method: 'DELETE',
      }),
  },

  reviews: {
    listAdmin: (status) =>
      request(`/api/reviews/admin${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`),
    updateStatus: (id, status) =>
      request(`/api/reviews/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    remove: (id) =>
      request(`/api/reviews/${id}`, {
        method: 'DELETE',
      }),
  },
};
