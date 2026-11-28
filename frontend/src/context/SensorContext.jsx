import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiService } from '../services/api';

const SensorContext = createContext(null);

export const SensorProvider = ({ children }) => {
  const [latestReading, setLatestReading] = useState({
    adcValue: 420,
    voltage: 0.34,
    status: 'SAFE',
    led: false,
    buzzer: false,
    timestamp: new Date().toISOString(),
  });

  const [history, setHistory] = useState([
    { time: '10:00:00', adcValue: 390, voltage: 0.31, status: 'SAFE' },
    { time: '10:00:03', adcValue: 410, voltage: 0.33, status: 'SAFE' },
    { time: '10:00:06', adcValue: 425, voltage: 0.34, status: 'SAFE' },
    { time: '10:00:09', adcValue: 430, voltage: 0.35, status: 'SAFE' },
    { time: '10:00:12', adcValue: 420, voltage: 0.34, status: 'SAFE' },
  ]);

  const [alerts, setAlerts] = useState([
    {
      id: 'alt-1',
      type: 'INFO',
      status: 'SAFE',
      message: 'System initialized. MQ-2 sensor calibrated at baseline reading.',
      adcValue: 410,
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
  ]);

  const [device, setDevice] = useState({
    deviceId: 'ESP32-SMOKE-01',
    status: 'ONLINE',
    ipAddress: '192.168.1.45',
    macAddress: '24:6F:28:AB:C1:90',
    wifiSSID: 'Lab_IoT_Network',
    wifiSignal: -58,
    firmwareVersion: 'v1.0.4',
    mode: 'HARDWARE', // 'HARDWARE' or 'SIMULATION'
    lastSeen: new Date().toISOString(),
    uptime: '2h 45m',
  });

  const [settings, setSettings] = useState({
    warningThreshold: 1500,
    criticalThreshold: 2800,
    pollInterval: 3000,
    notificationSound: true,
  });

  const [backendConnected, setBackendConnected] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Demo simulation state generator for evaluation when backend is offline
  const generateSimulatedReading = useCallback(() => {
    setLatestReading((prev) => {
      // Small random fluctuation around previous value with occasional trend
      const delta = (Math.random() - 0.48) * 120;
      let nextAdc = Math.round(Math.max(200, Math.min(3900, prev.adcValue + delta)));

      const vWarn = settingsRef.current.warningThreshold;
      const vCrit = settingsRef.current.criticalThreshold;

      let nextStatus = 'SAFE';
      let led = false;
      let buzzer = false;

      if (nextAdc >= vCrit) {
        nextStatus = 'CRITICAL';
        led = true;
        buzzer = true;
      } else if (nextAdc >= vWarn) {
        nextStatus = 'WARNING';
        led = true;
        buzzer = false;
      }

      const voltage = Number(((nextAdc / 4095) * 3.3).toFixed(2));
      const nowStr = new Date().toLocaleTimeString();
      const isoNow = new Date().toISOString();

      const newReading = {
        adcValue: nextAdc,
        voltage,
        status: nextStatus,
        led,
        buzzer,
        timestamp: isoNow,
      };

      setHistory((prevHistory) => {
        const updated = [...prevHistory, { time: nowStr, adcValue: nextAdc, voltage, status: nextStatus }];
        return updated.slice(-30);
      });

      // Add alert on state change
      if (nextStatus !== prev.status) {
        setAlerts((prevAlerts) => [
          {
            id: `alt-${Date.now()}`,
            type: nextStatus,
            status: nextStatus,
            message:
              nextStatus === 'CRITICAL'
                ? `CRITICAL SMOKE DETECTED! Sensor ADC ${nextAdc} exceeded critical threshold (${vCrit}). Buzzer and LED activated.`
                : nextStatus === 'WARNING'
                  ? `WARNING: Elevated smoke level detected! ADC ${nextAdc} reached warning threshold (${vWarn}). LED activated.`
                  : `System restored to SAFE state. Sensor ADC ${nextAdc} is below warning threshold (${vWarn}).`,
            adcValue: nextAdc,
            timestamp: isoNow,
          },
          ...prevAlerts.slice(0, 49),
        ]);
      }

      return newReading;
    });
    setLastUpdated(new Date());
  }, []);

  // Fetch real data from backend
  const fetchLiveData = useCallback(async () => {
    try {
      const [telemetry, histData, alertsData, devData, settsData] = await Promise.allSettled([
        apiService.getLatestTelemetry(),
        apiService.getTelemetryHistory(30),
        apiService.getAlerts(50),
        apiService.getDeviceStatus(),
        apiService.getSettings(),
      ]);

      if (telemetry.status === 'fulfilled' && telemetry.value) {
        const t = telemetry.value;
        const adc = Number(t.adcValue ?? t.rawAdc ?? 0);
        const volt = Number(t.voltage ?? ((adc / 4095) * 3.3).toFixed(2));

        setLatestReading({
          adcValue: adc,
          voltage: volt,
          status: t.status || 'SAFE',
          led: Boolean(t.led),
          buzzer: Boolean(t.buzzer),
          timestamp: t.timestamp || new Date().toISOString(),
        });
        setBackendConnected(true);
      } else {
        throw new Error('Telemetry request failed');
      }

      if (histData.status === 'fulfilled' && Array.isArray(histData.value)) {
        const formatted = histData.value.map((item) => ({
          time: new Date(item.timestamp).toLocaleTimeString(),
          adcValue: item.adcValue,
          voltage: item.voltage || Number(((item.adcValue / 4095) * 3.3).toFixed(2)),
          status: item.status,
        }));
        setHistory(formatted);
      }

      if (alertsData.status === 'fulfilled' && Array.isArray(alertsData.value)) {
        setAlerts(alertsData.value);
      }

      if (devData.status === 'fulfilled' && devData.value) {
        setDevice(devData.value);
      }

      if (settsData.status === 'fulfilled' && settsData.value) {
        setSettings((prev) => ({ ...prev, ...settsData.value }));
      }

      setLastUpdated(new Date());
    } catch (err) {
      // Backend not reached
      setBackendConnected(false);
      if (isDemoMode) {
        generateSimulatedReading();
      }
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, generateSimulatedReading]);

  // Polling effect: periodic fetching every ~3 seconds
  useEffect(() => {
    fetchLiveData();
    const interval = setInterval(() => {
      fetchLiveData();
    }, 1000 * 60);

    return () => clearInterval(interval);
  }, [fetchLiveData]);

  // Manual spike triggers for testing thresholds and state response
  const triggerSimulationLevel = (level) => {
    setIsDemoMode(true);
    let targetAdc = 400;
    if (level === 'WARNING') targetAdc = settings.warningThreshold + 250;
    if (level === 'CRITICAL') targetAdc = settings.criticalThreshold + 450;
    if (level === 'SAFE') targetAdc = Math.min(600, settings.warningThreshold - 300);

    const vWarn = settings.warningThreshold;
    const vCrit = settings.criticalThreshold;
    let nextStatus = 'SAFE';
    let led = false;
    let buzzer = false;

    if (targetAdc >= vCrit) {
      nextStatus = 'CRITICAL';
      led = true;
      buzzer = true;
    } else if (targetAdc >= vWarn) {
      nextStatus = 'WARNING';
      led = true;
      buzzer = false;
    }

    const voltage = Number(((targetAdc / 4095) * 3.3).toFixed(2));
    const nowStr = new Date().toLocaleTimeString();
    const isoNow = new Date().toISOString();

    setLatestReading({
      adcValue: targetAdc,
      voltage,
      status: nextStatus,
      led,
      buzzer,
      timestamp: isoNow,
    });

    setHistory((prev) => [
      ...prev.slice(1),
      { time: nowStr, adcValue: targetAdc, voltage, status: nextStatus },
    ]);

    setAlerts((prev) => [
      {
        id: `alt-${Date.now()}`,
        type: nextStatus,
        status: nextStatus,
        message:
          nextStatus === 'CRITICAL'
            ? `[TEST] CRITICAL smoke condition simulated! ADC: ${targetAdc} >= ${vCrit}. LED: ON, Buzzer: ON.`
            : nextStatus === 'WARNING'
              ? `[TEST] WARNING smoke condition simulated! ADC: ${targetAdc} >= ${vWarn}. LED: ON, Buzzer: OFF.`
              : `[TEST] SAFE smoke condition simulated. ADC: ${targetAdc} < ${vWarn}. LED: OFF, Buzzer: OFF.`,
        adcValue: targetAdc,
        timestamp: isoNow,
      },
      ...prev,
    ]);
  };

  const updateThresholdSettings = async (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    if (backendConnected) {
      try {
        await apiService.updateSettings(newSettings);
      } catch (e) {
        console.warn('Could not save settings to backend:', e);
      }
    }
  };

  const clearAlertHistory = async () => {
    setAlerts([]);
    if (backendConnected) {
      try {
        await apiService.clearAlerts();
      } catch (e) {
        console.warn('Could not clear alerts on backend:', e);
      }
    }
  };

  return (
    <SensorContext.Provider
      value={{
        latestReading,
        history,
        alerts,
        device,
        settings,
        backendConnected,
        isDemoMode,
        setIsDemoMode,
        loading,
        lastUpdated,
        refreshData: fetchLiveData,
        triggerSimulationLevel,
        updateThresholdSettings,
        clearAlertHistory,
      }}
    >
      {children}
    </SensorContext.Provider>
  );
};

export const useSensor = () => {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error('useSensor must be used within a SensorProvider');
  }
  return context;
};
