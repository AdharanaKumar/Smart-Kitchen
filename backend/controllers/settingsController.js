import Settings from '../models/Settings.js';
import { memoryStore } from './telemetryController.js';
import mongoose from 'mongoose';

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    if (isDbConnected()) {
      let settings = await Settings.findOne();
      if (!settings) {
        settings = await Settings.create({
          warningThreshold: Number(process.env.DEFAULT_WARNING_THRESHOLD) || 1500,
          criticalThreshold: Number(process.env.DEFAULT_CRITICAL_THRESHOLD) || 2800,
          pollInterval: 3000,
        });
      }
      return res.status(200).json(settings);
    }
    return res.status(200).json(memoryStore.settings);
  } catch (error) {
    return res.status(200).json(memoryStore.settings);
  }
};

// PUT /api/settings
export const updateSettings = async (req, res) => {
  try {
    const { warningThreshold, criticalThreshold, pollInterval, simulationMode } = req.body;

    const warn = Number(warningThreshold);
    const crit = Number(criticalThreshold);

    if (warningThreshold !== undefined) {
      if (isNaN(warn) || warn < 100 || warn > 3900) {
        return res.status(400).json({
          success: false,
          error: 'Warning threshold must be a valid number between 100 and 3900 ADC counts.',
        });
      }
    }

    if (criticalThreshold !== undefined) {
      if (isNaN(crit) || (warningThreshold !== undefined && crit <= warn) || crit > 4095) {
        return res.status(400).json({
          success: false,
          error: 'Critical threshold must be greater than Warning threshold and at most 4095 ADC counts.',
        });
      }
    }

    const updates = {
      ...(warningThreshold !== undefined && { warningThreshold: warn }),
      ...(criticalThreshold !== undefined && { criticalThreshold: crit }),
      ...(pollInterval !== undefined && { pollInterval: Number(pollInterval) }),
      ...(simulationMode !== undefined && { simulationMode: Boolean(simulationMode) }),
      updatedAt: new Date(),
    };

    if (isDbConnected()) {
      const updated = await Settings.findOneAndUpdate(
        {},
        { $set: updates },
        { new: true, upsert: true }
      );
      memoryStore.settings = { ...memoryStore.settings, ...updates };
      return res.status(200).json({ success: true, settings: updated });
    }

    memoryStore.settings = { ...memoryStore.settings, ...updates };
    return res.status(200).json({ success: true, settings: memoryStore.settings });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
