import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema(
  {
    warningThreshold: {
      type: Number,
      required: true,
      default: 1500,
      min: 100,
      max: 3900,
    },
    criticalThreshold: {
      type: Number,
      required: true,
      default: 2800,
      min: 200,
      max: 4095,
    },
    pollInterval: {
      type: Number,
      default: 3000,
      min: 500,
      max: 10000,
    },
    simulationMode: {
      type: Boolean,
      default: false,
    },
    notificationSound: {
      type: Boolean,
      default: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Settings = mongoose.model('Settings', SettingsSchema);
export default Settings;
