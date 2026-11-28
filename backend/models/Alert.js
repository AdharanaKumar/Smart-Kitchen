import mongoose from 'mongoose';

const AlertSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      index: true,
      default: 'ESP32-SMOKE-01',
    },
    type: {
      type: String,
      enum: ['SAFE', 'WARNING', 'CRITICAL', 'INFO'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['SAFE', 'WARNING', 'CRITICAL', 'INFO'],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    adcValue: {
      type: Number,
      required: true,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

AlertSchema.index({ timestamp: -1 });

export const Alert = mongoose.model('Alert', AlertSchema);
export default Alert;
