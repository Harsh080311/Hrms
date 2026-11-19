const API_BASE = '/api';

export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('storerate_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || (data.errors ? Object.values(data.errors).join(', ') : 'Request failed'));
    error.status = response.status;
    error.errors = data.errors;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  me: () => request('/auth/me'),
  changePassword: (passwords) => request('/auth/change-password', { method: 'PUT', body: JSON.stringify(passwords) }),

  // Admin
  getAdminStats: () => request('/admin/dashboard'),
  getAdminUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/users${query ? `?${query}` : ''}`);
  },
  createAdminUser: (userData) => request('/admin/users', { method: 'POST', body: JSON.stringify(userData) }),
  getAdminStores: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/stores${query ? `?${query}` : ''}`);
  },
  createAdminStore: (storeData) => request('/admin/stores', { method: 'POST', body: JSON.stringify(storeData) }),
  getStoreOwners: () => request('/admin/store-owners'),

  // Stores & Ratings
  getStores: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/stores${query ? `?${query}` : ''}`);
  },
  submitStoreRating: (storeId, rating) => request(`/stores/${storeId}/rating`, {
    method: 'POST',
    body: JSON.stringify({ rating })
  }),

  // Store Owner
  getOwnerDashboard: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/store-owner/dashboard${query ? `?${query}` : ''}`);
  }
};
