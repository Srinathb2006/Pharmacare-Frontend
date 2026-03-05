const isProduction = import.meta.env.PROD;

const getBaseUrl = (endpoint) => {
  if (!isProduction) return endpoint;

  if (endpoint.startsWith('/api/auth') || endpoint.startsWith('/api/users')) {
    return import.meta.env.VITE_AUTH_URL.replace(/\/$/, '') + endpoint.replace('/api', '');
  }
  if (endpoint.startsWith('/api/medicines') || endpoint.startsWith('/api/suppliers') || endpoint.startsWith('/api/purchase-orders')) {
    return import.meta.env.VITE_INVENTORY_URL.replace(/\/$/, '') + endpoint;
  }
  if (endpoint.startsWith('/api/billing') || endpoint.startsWith('/api/bills') || endpoint.startsWith('/api/dashboard') || endpoint.startsWith('/api/prescriptions')) {
    return import.meta.env.VITE_BILLING_URL.replace(/\/$/, '') + endpoint;
  }
  if (endpoint.startsWith('/api/payment')) {
    return import.meta.env.VITE_PAYMENT_URL.replace(/\/$/, '') + endpoint;
  }
  if (endpoint.startsWith('/api/reports')) {

    if (endpoint.startsWith('/api/reports/export')) {
      return import.meta.env.VITE_REPORT_URL.replace(/\/$/, '') + endpoint;
    }
    return import.meta.env.VITE_BILLING_URL.replace(/\/$/, '') + endpoint;
  }
  if (endpoint.startsWith('/api/notifications') || endpoint.startsWith('/api/password') || endpoint.startsWith('/api/settings')) {
    return import.meta.env.VITE_NOTIFICATION_URL.replace(/\/$/, '') + endpoint.replace('/api', '');
  }

  return endpoint;
};

let logoutCallback = null;

export function setLogoutCallback(callback) {
  logoutCallback = callback;
}

async function handleResponse(response) {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('pharmacare_user');
      if (logoutCallback) {
        logoutCallback();
      }
    }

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
    const endpointLower = endpoint.toLowerCase();
    const isAuthEndpoint = endpointLower.includes('auth/login') || endpointLower.includes('forgot-password') || endpointLower.includes('reset-password');

    if (token && !isAuthEndpoint) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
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
    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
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
    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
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
    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: `Error ${response.status}` }));
      throw new Error(errorData.message || `Error ${response.status}`);
    }

    return await response.blob();
  },

  async postBlob(endpoint, data) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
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
    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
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
    const baseUrl = getBaseUrl(endpoint);
    const url = `${baseUrl}${queryString ? `?${queryString}` : ''}`;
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
    const url = getBaseUrl(endpoint);
    const response = await fetch(url, {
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

export const billingService = {
  getBills: () => api.get('/api/billing'),
  getBillById: (id) => api.get(`/api/billing/${id}`),
  getPaidBillsByDate: (from, to) => api.get(`/api/billing/bills/paid-by-date?from=${from}&to=${to}`),
  checkout: (request) => api.post('/api/billing/checkout', request),
  markPaid: (id) => api.put(`/api/billing/${id}/mark-paid`),
};

export const reportService = {
  exportReport: (reportType, fromDate, toDate) =>
    api.postBlob('/api/reports/export', {
      reportType,
      fromDate: fromDate.toISOString().split('T')[0],
      toDate: toDate.toISOString().split('T')[0]
    }),
  getStaffPerformance: () => api.get('/api/reports/staff-performance'),
  getTotalSales: (request) => api.post('/api/reports/sales', {
    ...request,
    startDate: request.from,
    endDate: request.to,
    from: request.from,
    to: request.to,
    fromDate: request.from,
    toDate: request.to
  }),
};
