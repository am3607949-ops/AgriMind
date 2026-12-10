const API_ORIGIN = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');
export const API_BASE_ORIGIN = API_ORIGIN;
const API_BASE = `${API_ORIGIN}/api`;

function getAuthHeaders(isFormData: boolean = false): HeadersInit {
  const token = localStorage.getItem('agrimind_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

export const api = {
  // Auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Authentication failed' }));
      throw new Error(err.detail || 'Login failed');
    }
    return res.json();
  },

  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(err.detail || 'Registration failed');
    }
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  },

  // Farmer
  async getFarmerStats() {
    const res = await fetch(`${API_BASE}/farmer/dashboard-stats`, { headers: getAuthHeaders() });
    return res.json();
  },

  async getFarmerListings() {
    const res = await fetch(`${API_BASE}/farmer/listings`, { headers: getAuthHeaders() });
    return res.json();
  },

  async createCropListing(data: any) {
    const res = await fetch(`${API_BASE}/farmer/listings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create crop listing');
    return res.json();
  },

  async deleteCropListing(id: number) {
    const res = await fetch(`${API_BASE}/farmer/listings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async getFarmerMatchingRequests() {
    const res = await fetch(`${API_BASE}/farmer/matching-requests`, { headers: getAuthHeaders() });
    return res.json();
  },

  // Factory
  async getFactoryStats() {
    const res = await fetch(`${API_BASE}/factory/dashboard-stats`, { headers: getAuthHeaders() });
    return res.json();
  },

  async getFactoryRequests() {
    const res = await fetch(`${API_BASE}/factory/requests`, { headers: getAuthHeaders() });
    return res.json();
  },

  async createFactoryRequest(data: any) {
    const res = await fetch(`${API_BASE}/factory/requests`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create purchase request');
    return res.json();
  },

  async getRequestMatches(requestId: number) {
    const res = await fetch(`${API_BASE}/factory/requests/${requestId}/matches`, { headers: getAuthHeaders() });
    return res.json();
  },

  async browseSuppliers(cropId?: number) {
    const url = cropId ? `${API_BASE}/factory/browse-suppliers?crop_id=${cropId}` : `${API_BASE}/factory/browse-suppliers`;
    const res = await fetch(url);
    return res.json();
  },

  // Matching Matrix
  async getMatchingMatrix() {
    const res = await fetch(`${API_BASE}/matching/matrix`);
    return res.json();
  },

  async recalculateMatches() {
    const res = await fetch(`${API_BASE}/matching/recalculate`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Orders
  async createOrder(data: any) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create order');
    return res.json();
  },

  async getOrders() {
    const res = await fetch(`${API_BASE}/orders`, { headers: getAuthHeaders() });
    return res.json();
  },

  async updateOrderStatus(orderId: number, data: { delivery_status?: string; payment_status?: string }) {
    const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Data Analysis Studio
  async uploadDataset(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/studio/upload`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'File processing failed');
    }
    return res.json();
  },

  async listDatasets() {
    const res = await fetch(`${API_BASE}/studio/datasets`, { headers: getAuthHeaders() });
    return res.json();
  },

  async getDatasetDetails(id: number) {
    const res = await fetch(`${API_BASE}/studio/datasets/${id}`);
    if (!res.ok) throw new Error('Failed to fetch dataset');
    return res.json();
  },

  async getCustomChart(data: any) {
    const res = await fetch(`${API_BASE}/studio/custom-chart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async cleanDataset(data: any) {
    const res = await fetch(`${API_BASE}/studio/clean`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async chatWithDataset(data: { dataset_id: number; message: string; conversation_id?: number }) {
    const res = await fetch(`${API_BASE}/studio/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Chat query failed');
    return res.json();
  },

  // AI Intelligence
  async predictCropPrice(data: any) {
    const res = await fetch(`${API_BASE}/intelligence/price-prediction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async forecastProduction(data: any) {
    const res = await fetch(`${API_BASE}/intelligence/production-forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getDemandForecast(cropName: string) {
    const res = await fetch(`${API_BASE}/intelligence/demand-forecast?crop_name=${encodeURIComponent(cropName)}`);
    return res.json();
  },

  async evaluateSupplier(data: any) {
    const res = await fetch(`${API_BASE}/intelligence/supplier-evaluation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async calculateSmartIrrigation(data: any) {
    const res = await fetch(`${API_BASE}/intelligence/smart-irrigation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getMarketIntelligence() {
    const res = await fetch(`${API_BASE}/intelligence/market-intelligence`);
    return res.json();
  },

  // Global Analytics & Crops
  async getAnalyticsDashboard(cropFilter?: string, regionFilter?: string) {
    let url = `${API_BASE}/analytics/dashboard`;
    const params = new URLSearchParams();
    if (cropFilter) params.append('crop_filter', cropFilter);
    if (regionFilter) params.append('region_filter', regionFilter);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url);
    return res.json();
  },

  async getCrops() {
    const res = await fetch(`${API_BASE}/analytics/crops`);
    return res.json();
  },

  // Admin
  async getAdminUsers() {
    const res = await fetch(`${API_BASE}/admin/users`, { headers: getAuthHeaders() });
    return res.json();
  },

  async toggleUserStatus(userId: number) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/toggle-status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async toggleUserVerification(userId: number) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/verify`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async getSystemHealth() {
    const res = await fetch(`${API_BASE}/admin/system-health`, { headers: getAuthHeaders() });
    return res.json();
  },
};
