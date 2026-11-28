import Device from '../models/Device.js';
import { memoryStore } from './telemetryController.js';
import mongoose from 'mongoose';

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/device
export const getDeviceStatus = async (req, res) => {
  try {
    if (isDbConnected()) {
      const dev = await Device.findOne({ deviceId: 'ESP32-SMOKE-01' });
      if (dev) {
        return res.status(200).json(dev);
      }
    }
    return res.status(200).json(memoryStore.device);
  } catch (error) {
    return res.status(200).json(memoryStore.device);
  }
};

// PUT /api/device
export const updateDevice = async (req, res) => {
  try {
    const updates = req.body;
    if (isDbConnected()) {
      const updated = await Device.findOneAndUpdate(
        { deviceId: 'ESP32-SMOKE-01' },
        { $set: updates },
        { new: true, upsert: true }
      );
      return res.status(200).json(updated);
    }

    memoryStore.device = { ...memoryStore.device, ...updates };
    return res.status(200).json(memoryStore.device);
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
