import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { startSimulation } from './controllers/simulationController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'IoT Smart Smoke Detection & Automated Safety System API is running.',
    documentation: '/api/health',
    telemetryEndpoint: 'POST /api/telemetry',
  });
});

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`================================================================`);
  console.log(` IoT Smoke Detection & Safety System - Backend Server Running   `);
  console.log(` Port: ${PORT}                                                  `);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}         `);
  console.log(` ESP32 Telemetry Endpoint: POST http://localhost:${PORT}/api/telemetry`);
  console.log(`================================================================`);

  // Optionally auto-start simulation if flagged in environment
  if (process.env.ENABLE_BACKEND_SIMULATION === 'true') {
    startSimulation(3000);
  }
});

// Graceful termination handling
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Shutting down gracefully...');
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
});
