import express from 'express';
import telemetryRoutes from './telemetryRoutes.js';
import alertRoutes from './alertRoutes.js';
import deviceRoutes from './deviceRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import simulationRoutes from './simulationRoutes.js';

const router = express.Router();

// Root API Health & Info
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'HEALTHY',
    service: 'IoT Smoke Detection & Automated Safety System API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/telemetry', telemetryRoutes);
router.use('/alerts', alertRoutes);
router.use('/device', deviceRoutes);
router.use('/settings', settingsRoutes);
router.use('/simulation', simulationRoutes);

export default router;
