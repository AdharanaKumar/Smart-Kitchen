import Alert from '../models/Alert.js';
import { memoryStore } from './telemetryController.js';
import mongoose from 'mongoose';

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/alerts
export const getAlerts = async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const filterType = req.query.type;

    if (isDbConnected()) {
      const query = filterType && filterType !== 'ALL' ? { type: filterType } : {};
      const alerts = await Alert.find(query).sort({ timestamp: -1 }).limit(limit);
      return res.status(200).json(alerts);
    }

    let filtered = memoryStore.alerts;
    if (filterType && filterType !== 'ALL') {
      filtered = filtered.filter((a) => a.type === filterType || a.status === filterType);
    }
    return res.status(200).json(filtered.slice(0, limit));
  } catch (error) {
    return res.status(200).json(memoryStore.alerts);
  }
};

// DELETE /api/alerts
export const clearAlerts = async (req, res) => {
  try {
    if (isDbConnected()) {
      await Alert.deleteMany({});
    }
    memoryStore.alerts = [];
    return res.status(200).json({ success: true, message: 'All alerts cleared successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
