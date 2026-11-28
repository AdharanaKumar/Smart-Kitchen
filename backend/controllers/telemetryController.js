import SensorReading from '../models/SensorReading.js';
import Alert from '../models/Alert.js';
import Device from '../models/Device.js';
import Settings from '../models/Settings.js';
import mongoose from 'mongoose';

// In-memory cache & fallback when MongoDB is temporarily disconnected
export const memoryStore = {
  latestReading: {
    deviceId: 'ESP32-SMOKE-01',
    adcValue: 420,
    voltage: 0.34,
    status: 'SAFE',
    led: false,
    buzzer: false,
    source: 'HARDWARE',
    timestamp: new Date().toISOString(),
  },
  history: [
    { time: '10:00:00', adcValue: 390, voltage: 0.31, status: 'SAFE', timestamp: new Date(Date.now() - 12000) },
    { time: '10:00:03', adcValue: 410, voltage: 0.33, status: 'SAFE', timestamp: new Date(Date.now() - 9000) },
    { time: '10:00:06', adcValue: 425, voltage: 0.34, status: 'SAFE', timestamp: new Date(Date.now() - 6000) },
    { time: '10:00:09', adcValue: 430, voltage: 0.35, status: 'SAFE', timestamp: new Date(Date.now() - 3000) },
    { time: '10:00:12', adcValue: 420, voltage: 0.34, status: 'SAFE', timestamp: new Date() },
  ],
  alerts: [
    {
      id: 'alt-init',
      deviceId: 'ESP32-SMOKE-01',
      type: 'INFO',
      status: 'SAFE',
      message: 'System backend initialized. Sensor monitoring baseline active.',
      adcValue: 410,
      timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    },
  ],
  device: {
    deviceId: 'ESP32-SMOKE-01',
    name: 'Smoke Detection Safety Node 01',
    status: 'ONLINE',
    ipAddress: '192.168.1.45',
    macAddress: '24:6F:28:AB:C1:90',
    wifiSSID: 'Lab_IoT_Network',
    wifiSignal: -58,
    mode: 'HARDWARE',
    firmwareVersion: 'v1.0.4',
    lastSeen: new Date().toISOString(),
  },
  settings: {
    warningThreshold: 1500,
    criticalThreshold: 2800,
    pollInterval: 3000,
    simulationMode: false,
  },
  previousStatus: 'SAFE',
};

// Helper: Check if MongoDB is currently connected
const isDbConnected = () => mongoose.connection.readyState === 1;

// Helper: Get active thresholds
export const getActiveThresholds = async () => {
  if (isDbConnected()) {
    try {
      let settings = await Settings.findOne();
      if (!settings) {
        settings = await Settings.create({
          warningThreshold: Number(process.env.DEFAULT_WARNING_THRESHOLD) || 1500,
          criticalThreshold: Number(process.env.DEFAULT_CRITICAL_THRESHOLD) || 2800,
          pollInterval: 3000,
        });
      }
      return {
        warningThreshold: settings.warningThreshold,
        criticalThreshold: settings.criticalThreshold,
      };
    } catch (e) {
      console.warn('[Settings] Error fetching settings from DB, using fallback:', e.message);
    }
  }
  return {
    warningThreshold: memoryStore.settings.warningThreshold,
    criticalThreshold: memoryStore.settings.criticalThreshold,
  };
};

/**
 * Core Telemetry Pipeline
 * Processes incoming data from physical ESP32 or simulation engine
 */
export const processTelemetryData = async ({
  deviceId = 'ESP32-SMOKE-01',
  adcValue,
  voltage,
  source = 'HARDWARE',
  ipAddress = '192.168.1.45',
}) => {
  const parsedAdc = Math.round(Number(adcValue));
  if (isNaN(parsedAdc) || parsedAdc < 0 || parsedAdc > 4095) {
    throw new Error('Invalid raw ADC reading. Must be integer between 0 and 4095.');
  }

  // Calculate voltage (0–3.3V) if not supplied
  const parsedVoltage = voltage !== undefined
    ? Number(Number(voltage).toFixed(2))
    : Number(((parsedAdc / 4095) * 3.3).toFixed(2));

  // Retrieve current thresholds
  const { warningThreshold, criticalThreshold } = await getActiveThresholds();

  // Evaluate 3 operating states strictly based on thresholds:
  let status = 'SAFE';
  let led = false;
  let buzzer = false;

  if (parsedAdc >= criticalThreshold) {
    status = 'CRITICAL';
    led = true;
    buzzer = true;
  } else if (parsedAdc >= warningThreshold) {
    status = 'WARNING';
    led = true;
    buzzer = false;
  }

  const timestamp = new Date();
  const readingData = {
    deviceId,
    adcValue: parsedAdc,
    voltage: parsedVoltage,
    status,
    led,
    buzzer,
    source,
    timestamp,
  };

  let alertRecord = null;
  const previousStatus = isDbConnected() ? memoryStore.previousStatus : memoryStore.previousStatus;

  // Generate alert ONLY when state changes (avoids duplicate alerts while state is unchanged)
  if (status !== previousStatus) {
    let alertMessage = '';
    if (status === 'CRITICAL') {
      alertMessage = `CRITICAL SMOKE DETECTED! Sensor ADC ${parsedAdc} exceeded critical threshold (${criticalThreshold}). Physical LED and Buzzer activated.`;
    } else if (status === 'WARNING') {
      alertMessage = `WARNING: Elevated smoke level detected. Sensor ADC ${parsedAdc} reached warning threshold (${warningThreshold}). Physical LED activated.`;
    } else {
      alertMessage = `System restored to SAFE status. Sensor ADC ${parsedAdc} returned below warning threshold (${warningThreshold}).`;
    }

    alertRecord = {
      id: `alt-${Date.now()}`,
      deviceId,
      type: status,
      status,
      message: alertMessage,
      adcValue: parsedAdc,
      timestamp,
      resolved: status === 'SAFE',
    };

    memoryStore.previousStatus = status;

    if (isDbConnected()) {
      try {
        await Alert.create(alertRecord);
      } catch (err) {
        console.warn('[Alert] DB write error:', err.message);
      }
    }
    memoryStore.alerts.unshift(alertRecord);
    if (memoryStore.alerts.length > 100) memoryStore.alerts.pop();
  }

  // Store reading in memory
  memoryStore.latestReading = { ...readingData };
  memoryStore.history.push({
    time: timestamp.toLocaleTimeString(),
    adcValue: parsedAdc,
    voltage: parsedVoltage,
    status,
    timestamp,
  });
  if (memoryStore.history.length > 50) memoryStore.history.shift();

  // Update device record
  memoryStore.device.lastSeen = timestamp.toISOString();
  memoryStore.device.status = 'ONLINE';
  memoryStore.device.ipAddress = ipAddress;
  memoryStore.device.mode = source;

  // Persist to MongoDB if connected
  if (isDbConnected()) {
    try {
      await Promise.allSettled([
        SensorReading.create(readingData),
        Device.findOneAndUpdate(
          { deviceId },
          {
            $set: {
              status: 'ONLINE',
              ipAddress,
              mode: source,
              lastSeen: timestamp,
            },
          },
          { upsert: true, new: true }
        ),
      ]);
    } catch (dbErr) {
      console.warn('[SensorReading] DB persistence warning:', dbErr.message);
    }
  }

  return {
    reading: readingData,
    alertGenerated: alertRecord,
    thresholds: { warningThreshold, criticalThreshold },
  };
};

// HTTP Controller: POST /api/telemetry
export const receiveTelemetry = async (req, res) => {
  try {
    const { deviceId, adcValue, voltage, source } = req.body;

    if (adcValue === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: adcValue (raw ADC range: 0–4095)',
      });
    }

    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '192.168.1.45';

    const result = await processTelemetryData({
      deviceId: deviceId || 'ESP32-SMOKE-01',
      adcValue,
      voltage,
      source: source || 'HARDWARE',
      ipAddress: typeof clientIp === 'string' ? clientIp.replace('::ffff:', '') : '192.168.1.45',
    });

    return res.status(200).json({
      success: true,
      message: 'Telemetry processed successfully',
      data: result.reading,
      alert: result.alertGenerated,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// HTTP Controller: GET /api/telemetry/latest
export const getLatestTelemetry = async (req, res) => {
  try {
    if (isDbConnected()) {
      const latest = await SensorReading.findOne().sort({ timestamp: -1 });
      if (latest) {
        return res.status(200).json(latest);
      }
    }
    return res.status(200).json(memoryStore.latestReading);
  } catch (error) {
    return res.status(200).json(memoryStore.latestReading);
  }
};

// HTTP Controller: GET /api/telemetry/history
export const getTelemetryHistory = async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(5, Number(req.query.limit) || 30));

    if (isDbConnected()) {
      const docs = await SensorReading.find()
        .sort({ timestamp: -1 })
        .limit(limit);

      if (docs && docs.length > 0) {
        // Return sorted chronologically ascending for Recharts graphs
        const formatted = docs.reverse().map((d) => ({
          time: new Date(d.timestamp).toLocaleTimeString(),
          adcValue: d.adcValue,
          voltage: d.voltage,
          status: d.status,
          timestamp: d.timestamp,
        }));
        return res.status(200).json(formatted);
      }
    }

    return res.status(200).json(memoryStore.history.slice(-limit));
  } catch (error) {
    return res.status(200).json(memoryStore.history);
  }
};
