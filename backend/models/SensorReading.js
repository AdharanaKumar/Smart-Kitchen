import mongoose from 'mongoose';

const SensorReadingSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      index: true,
      default: 'ESP32-SMOKE-01',
    },
    adcValue: {
      type: Number,
      required: true,
      min: 0,
      max: 4095, // ESP32 12-bit ADC range
    },
    voltage: {
      type: Number,
      required: true,
      min: 0,
      max: 3.3, // ESP32 3.3V reference
    },
    status: {
      type: String,
      enum: ['SAFE', 'WARNING', 'CRITICAL'],
      required: true,
      index: true,
    },
    led: {
      type: Boolean,
      required: true,
      default: false,
    },
    buzzer: {
      type: Boolean,
      required: true,
      default: false,
    },
    source: {
      type: String,
      enum: ['HARDWARE', 'SIMULATION'],
      default: 'HARDWARE',
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

// Index for fast time-series retrieval
SensorReadingSchema.index({ timestamp: -1 });

export const SensorReading = mongoose.model('SensorReading', SensorReadingSchema);
export default SensorReading;
