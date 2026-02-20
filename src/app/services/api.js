const API_BASE_URL = ''; // Relative path for Vite Proxy

async function handleResponse(response) {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

  if (!response.ok) {
    console.error("API Error Details:", {
      status: response.status,
      statusText: response.statusText,
      url: response.url,
      data
    });
    const errorMessage = (data && typeof data === 'object') ? (data.message || JSON.stringify(data)) : (data || `Error ${response.status}`);
    throw new Error(errorMessage);
  }
  return data;
}

export const api = {
  async post(endpoint, data) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    // Skip token for login - use a more robust check
    if (token && !endpoint.toLowerCase().includes('auth/login')) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async postMultipart(endpoint, formData) {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    // Note: Do NOT set Content-Type for FormData, fetch will do it automatically with boundary
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(response);
  },

  async get(endpoint) {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers,
    });
    return handleResponse(response);
  },

  async getBlob(endpoint) {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: `Error ${response.status}` }));
      throw new Error(errorData.message || `Error ${response.status}`);
    }
    
    return await response.blob();
  },

  async put(endpoint, data) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async patch(endpoint, params = {}) {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_BASE_URL}${endpoint}${queryString ? `?${queryString}` : ''}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers,
    });
    return handleResponse(response);
  },

  async delete(endpoint) {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers,
    });
    return handleResponse(response);
  },
};

export const authService = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/users', userData),
};

export const paymentService = {
  createOrder: (request) => api.post('/api/payment/create-order', request),
  verifyPayment: (request) => api.post('/api/payment/verify', request),
  getPayments: () => api.get('/api/payment'),
};

export const notificationService = {
  getByRole: (role) => api.get(`/api/notifications/${role}`),
  markAsRead: (id) => api.patch(`/api/notifications/${id}/read`),
  delete: (id) => api.delete(`/api/notifications/${id}`),
};

export const passwordService = {
  request: (email) => api.post(`/api/password/request?email=${email}`),
  getPending: () => api.get('/api/password/pending'),
  approve: (email) => api.post(`/api/password/approve?email=${email}`),
};

export const settingsService = {
  get: () => api.get('/api/settings'),
  update: (settings) => api.put('/api/settings', settings),
};
