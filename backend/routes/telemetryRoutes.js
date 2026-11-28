import express from 'express';
import {
  receiveTelemetry,
  getLatestTelemetry,
  getTelemetryHistory,
} from '../controllers/telemetryController.js';

const router = express.Router();

// Main ESP32 hardware endpoint
router.post('/', receiveTelemetry);

// Dashboard live monitoring endpoints
router.get('/latest', getLatestTelemetry);
router.get('/history', getTelemetryHistory);

export default router;
