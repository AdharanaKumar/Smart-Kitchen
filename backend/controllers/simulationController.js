import { processTelemetryData, memoryStore } from './telemetryController.js';

let simulationInterval = null;

/**
 * Backend Simulation Mode (Master Project Context Section 6)
 * Generates realistic MQ-2 ADC readings and processes them via the exact same
 * telemetry pipeline as the physical hardware, tagging source as 'SIMULATION'.
 */
export const startSimulation = (intervalMs = 3000) => {
  if (simulationInterval) clearInterval(simulationInterval);

  simulationInterval = setInterval(async () => {
    try {
      const prevAdc = memoryStore.latestReading.adcValue || 420;
      // Drift with natural sensor noise
      const delta = (Math.random() - 0.48) * 110;
      const nextAdc = Math.round(Math.max(250, Math.min(3800, prevAdc + delta)));

      await processTelemetryData({
        deviceId: 'ESP32-SMOKE-01',
        adcValue: nextAdc,
        source: 'SIMULATION',
        ipAddress: '127.0.0.1 (SIM)',
      });
    } catch (err) {
      console.warn('[Simulation Engine] Error generating sample:', err.message);
    }
  }, intervalMs);

  memoryStore.settings.simulationMode = true;
  console.log('[Simulation Engine] Backend simulation started.');
};

export const stopSimulation = () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
  memoryStore.settings.simulationMode = false;
  console.log('[Simulation Engine] Backend simulation stopped.');
};

// POST /api/simulation/toggle
export const toggleSimulation = async (req, res) => {
  const { enabled, interval } = req.body;
  const isEnabled = enabled !== undefined ? Boolean(enabled) : !simulationInterval;

  if (isEnabled) {
    startSimulation(interval || 3000);
  } else {
    stopSimulation();
  }

  return res.status(200).json({
    success: true,
    simulationActive: Boolean(simulationInterval),
    mode: simulationInterval ? 'SIMULATION' : 'HARDWARE',
  });
};

// POST /api/simulation/trigger
// Inject an immediate condition (SAFE, WARNING, CRITICAL) for demonstration/viva testing
export const triggerSimulationCondition = async (req, res) => {
  try {
    const { level } = req.body; // 'SAFE' | 'WARNING' | 'CRITICAL'
    const warn = memoryStore.settings.warningThreshold;
    const crit = memoryStore.settings.criticalThreshold;

    let targetAdc = 420;
    if (level === 'WARNING') targetAdc = warn + 200;
    if (level === 'CRITICAL') targetAdc = crit + 400;
    if (level === 'SAFE') targetAdc = Math.max(300, warn - 400);

    const result = await processTelemetryData({
      deviceId: 'ESP32-SMOKE-01',
      adcValue: targetAdc,
      source: 'SIMULATION',
      ipAddress: '127.0.0.1 (DEMO)',
    });

    return res.status(200).json({
      success: true,
      message: `Simulated ${level} condition injected successfully`,
      data: result.reading,
      alert: result.alertGenerated,
    });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
