import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('flexmatch_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// One-shot retry helper for transient errors
const isTransient = (error) => {
  if (!error) return false;
  if (error.code === 'ECONNABORTED') return true; // timeout
  if (!error.response) return true;               // network error
  return [502, 503, 504].includes(error.response.status);
};

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const config = error.config || {};
    if (isTransient(error) && !config.__retried && config.method?.toLowerCase() === 'get') {
      config.__retried = true;
      await new Promise((r) => setTimeout(r, 500));
      try { return await api.request(config); } catch (e) { /* fall through */ }
    }
    if (error.response?.status === 401) {
      localStorage.removeItem('flexmatch_token');
      localStorage.removeItem('flexmatch_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

// ========== AUTH ==========
// All auth-related calls. `login` accepts a single { email, password } object.
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, code: otp }),
  resendOTP: (email) => api.post('/auth/resend-otp', { email }),
  selectRole: (role) => api.post('/auth/select-role', { role }),
  setupProfile: (data) => api.post('/auth/setup-profile', data),
  login: (data) => api.post('/auth/login', data),
  google: (idToken) => api.post('/auth/google', { idToken }),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  updateProfile: (data) => {
    const stored = JSON.parse(localStorage.getItem('flexmatch_user') || 'null');
    const role = stored?.role;
    if (role === 'GYM_OWNER') return api.put('/gyms/my-gym', data);
    return api.put('/client/profile', data);
  },
  logout: () => api.post('/auth/logout'),
};

// ========== GYMS ==========
export const gymsAPI = {
  getAllGyms: (filters) => api.get('/gyms', { params: filters }),
  getGymById: (id) => api.get(`/gyms/${id}`),
  createGym: (data) => api.post('/gyms', data),
  updateGym: (data) => api.put('/gyms/my-gym', data),
  deleteGym: (id) => api.delete(`/gyms/${id}`),
  getMyGym: () => api.get('/gyms/my-gym'),

  addService: (gymId, data) => api.post(`/gyms/${gymId}/services`, data),
  updateService: (gymId, serviceId, data) => api.put(`/gyms/${gymId}/services/${serviceId}`, data),
  deleteService: (gymId, serviceId) => api.delete(`/gyms/${gymId}/services/${serviceId}`),

  addTimeSlot: (gymId, serviceId, data) => api.post(`/gyms/${gymId}/services/${serviceId}/timeslots`, data),
  getTimeSlots: (gymId, serviceId) => api.get(`/gyms/${gymId}/services/${serviceId}/timeslots`),
};

// ========== BOOKINGS ==========
export const bookingsAPI = {
  createBooking: (data) => api.post('/bookings', data),
  createRecurringBooking: (data) => api.post('/bookings/recurring', data),
  getMyBookings: () => api.get('/bookings/my-bookings'),
  getGymBookings: () => api.get('/bookings/gym-bookings'),
  getGymPaymentHistory: () => api.get('/bookings/gym-payment-history'),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  cancelBooking: (bookingId, reason) => api.patch(`/bookings/${bookingId}/cancel`, { cancelReason: reason }),
  cancelBookingByOwner: (bookingId, reason) => api.patch(`/bookings/${bookingId}/cancel-by-owner`, { reason }),
  confirmBooking: (bookingId) => api.patch(`/bookings/${bookingId}/confirm`),
  completeBooking: (bookingId) => api.patch(`/bookings/${bookingId}/complete`),
};

// ========== NOTIFICATIONS ==========
export const notificationsAPI = {
  getMyNotifications: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

// ========== PAYMENTS ==========
export const paymentsAPI = {
  initiatePayment: (data) => api.post('/payments/initiate', data),
  verifyPayment: (paymentId) => api.get(`/payments/verify/${paymentId}`),
  getMyPaymentHistory: () => api.get('/payments/my-history'),
  getGymPaymentHistory: () => api.get('/payments/gym-history'),
};

// ========== ADMIN ==========
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getClients: () => api.get('/admin/clients'),
  getGymOwners: () => api.get('/admin/gym-owners'),
  getGyms: () => api.get('/admin/gyms'),
  getRevenue: () => api.get('/admin/revenue'),
  getNotifications: () => api.get('/admin/notifications'),
  deactivateUser: (id) => api.patch(`/admin/users/${id}/deactivate`),
  activateUser: (id) => api.patch(`/admin/users/${id}/activate`),
  deactivateGym: (id) => api.patch(`/admin/gyms/${id}/deactivate`),
  activateGym: (id) => api.patch(`/admin/gyms/${id}/activate`),
  resetGymOwner: (id) => api.patch(`/admin/gym-owners/${id}/reset`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};

// ========== AI ==========
// All AI traffic flows through the authenticated /api/ai backend route.
// The Node API forwards the request to the FastAPI service with the
// internal shared secret; the browser never talks to FastAPI directly.
export const assistAPI = {
  getPeakHours: (gymId) => api.get(`/ai/peak-hours/${gymId}`),
  getRevenueForecast: (gymId, periods = 30) =>
    api.get(`/ai/revenue/${gymId}`, { params: { periods } }),
  getCapacity: (gymId) => api.get(`/ai/capacity/${gymId}`),
  getPopularClasses: (gymId) => api.get(`/ai/popular/${gymId}`),
  getGymRecommendation: (gymId, lang = 'en') => api.get(`/ai/recommendation/${gymId}`, { params: { lang } }),
  getRecommendations: (clientId, topN = 5) =>
    api.get(`/ai/recommendations/${clientId}`, { params: { top_n: topN } }),
  chat: (message, data = {}) => api.post('/ai/chat', { message, ...data }),
};

export default api;
