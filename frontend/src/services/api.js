import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Telemetry
  getLatestTelemetry: async () => {
    const res = await apiClient.get('/telemetry/latest');
    return res.data;
  },

  getTelemetryHistory: async (limit = 30) => {
    const res = await apiClient.get(`/telemetry/history?limit=${limit}`);
    return res.data;
  },

  // Alerts
  getAlerts: async (limit = 50) => {
    const res = await apiClient.get(`/alerts?limit=${limit}`);
    return res.data;
  },

  clearAlerts: async () => {
    const res = await apiClient.delete('/alerts');
    return res.data;
  },

  // Device
  getDeviceStatus: async () => {
    const res = await apiClient.get('/device');
    return res.data;
  },

  // Settings
  getSettings: async () => {
    const res = await apiClient.get('/settings');
    return res.data;
  },

  updateSettings: async (settingsData) => {
    const res = await apiClient.put('/settings', settingsData);
    return res.data;
  },

  // Backend simulation toggle (if supported by backend)
  toggleSimulation: async (enabled) => {
    const res = await apiClient.post('/simulation/toggle', { enabled });
    return res.data;
  },
};

export default apiClient;
