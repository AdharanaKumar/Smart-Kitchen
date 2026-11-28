import mongoose from 'mongoose';

const DeviceSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      default: 'ESP32-SMOKE-01',
    },
    name: {
      type: String,
      default: 'Smoke Detection Safety Node 01',
    },
    status: {
      type: String,
      enum: ['ONLINE', 'OFFLINE', 'STANDBY'],
      default: 'ONLINE',
    },
    ipAddress: {
      type: String,
      default: '192.168.1.45',
    },
    macAddress: {
      type: String,
      default: '24:6F:28:AB:C1:90',
    },
    wifiSSID: {
      type: String,
      default: 'Lab_IoT_Network',
    },
    wifiSignal: {
      type: Number,
      default: -58, // in dBm
    },
    mode: {
      type: String,
      enum: ['HARDWARE', 'SIMULATION'],
      default: 'HARDWARE',
    },
    firmwareVersion: {
      type: String,
      default: 'v1.0.4',
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Device = mongoose.model('Device', DeviceSchema);
export default Device;
