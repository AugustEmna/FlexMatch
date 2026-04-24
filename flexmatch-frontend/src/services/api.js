import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const ASSIST_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

const assistApi = axios.create({
  baseURL: ASSIST_URL,
  headers: { 'Content-Type': 'application/json' },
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

// Handle responses globally
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('flexmatch_token');
      localStorage.removeItem('flexmatch_user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

assistApi.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error.response?.data || error)
);

// ========== AUTH ==========
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, code: otp }),
  resendOTP: (email) => api.post('/auth/resend-otp', { email }),
  selectRole: (email, role) => api.post('/auth/select-role', { email, role }),
  setupProfile: (data) => api.post('/auth/setup-profile', data),
  login: (data) => api.post('/auth/login', data),
  google: (idToken) => api.post('/auth/google', { idToken }),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  updateProfile: (data) => api.put('/client/profile', data),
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
  // ✅ FIXED — matches backend route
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
  deactivateUser: (id) => api.patch(`/admin/users/${id}/deactivate`),
  activateUser: (id) => api.patch(`/admin/users/${id}/activate`),
  deactivateGym: (id) => api.patch(`/admin/gyms/${id}/deactivate`),
  activateGym: (id) => api.patch(`/admin/gyms/${id}/activate`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};

// ========== Assist service — goes directly to port 8000 ==========
export const assistAPI = {
  getPeakHours: (gymId) => assistApi.get(`/ai/peak-hours/${gymId}`),
  getRevenueForecast: (gymId, periods = 30) => assistApi.get(`/ai/revenue-forecast/${gymId}`, { params: { periods } }),
  getCapacity: (gymId) => assistApi.get(`/ai/capacity/${gymId}`),
  getPopularClasses: (gymId) => assistApi.get(`/ai/popular-classes/${gymId}`),
  getRecommendations: (clientId, topN = 5) => assistApi.get(`/ai/recommendations/${clientId}`, { params: { top_n: topN } }),
  chat: (message, clientId) => assistApi.post('/ai/chat', { message, client_id: clientId }),
};

export default api;