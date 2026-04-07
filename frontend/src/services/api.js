// frontend/src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const changePassword = (data) => API.post('/auth/change-password', data);
export const registerStation = (data) => API.post('/auth/register-station', data);

// Stations
export const getPublicStates = () => API.get('/stations/public/states');
export const getMyStation = () => API.get('/stations/my');
export const getStationDashboardStats = () => API.get('/stations/dashboard-stats');

// HQ
export const getHQDashboard = () => API.get('/hq/dashboard');
export const getAllStations = (params) => API.get('/hq/stations', { params });
export const getPendingStations = () => API.get('/hq/stations/pending');
export const approveStation = (id) => API.post(`/hq/stations/${id}/approve`);
export const rejectStation = (id, data) => API.post(`/hq/stations/${id}/reject`, data);
export const getStateReport = (state, params) => API.get(`/hq/state-report/${state}`, { params });

// Alerts
export const getAlerts = (params) => API.get('/alerts', { params });
export const getAlertById = (id) => API.get(`/alerts/${id}`);
export const getAlertStats = () => API.get('/alerts/stats');
export const acknowledgeAlert = (id) => API.patch(`/alerts/${id}/acknowledge`);
export const resolveAlert = (id, data) => API.patch(`/alerts/${id}/resolve`, data);

// Suspects
export const getSuspects = (params) => API.get('/suspects', { params });
export const getSuspectById = (id) => API.get(`/suspects/${id}`);
export const getSuspectNetwork = (id) => API.get(`/suspects/${id}/network`);
export const blockSuspect = (id, data) => API.post(`/suspects/${id}/block`, data);
export const flagSuspect = (id) => API.post(`/suspects/${id}/flag`);
export const addNote = (id, data) => API.post(`/suspects/${id}/note`, data);
export const getPlatformStats = () => API.get('/suspects/stats/platform');
export const analyzeText = (data) => API.post('/suspects/analyze', data);

// Analytics
export const getOverview = () => API.get('/analytics/overview');
export const getTimeline = (params) => API.get('/analytics/timeline', { params });
export const getStateHeatmap = () => API.get('/analytics/heatmap');
export const getRiskDistribution = () => API.get('/analytics/risk-distribution');

export default API;

// Reports
export const getReports      = ()     => API.get('/reports');
export const generateReport  = (data) => API.post('/reports/generate', data);
export const getReportById   = (id)   => API.get(`/reports/${id}`);
