import React from 'react';
import { useSensor } from '../context/SensorContext';
import { Cpu, Wifi, Radio, Server, Activity, CheckCircle2, Shield, AlertTriangle } from 'lucide-react';

export const DeviceManagement = () => {
  const { device, backendConnected, isDemoMode } = useSensor();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">Device Management & Telemetry Pipeline</h2>
        <p className="text-xs text-slate-500">
          Hardware node identification, Wi-Fi parameters, and microcontroller interface
        </p>
      </div>

      {/* Hardware vs Simulation Notice Box (Master Project Context Rule) */}
      <div className={`p-4 rounded-xl border flex items-start gap-3 ${
        device.mode === 'HARDWARE' && !isDemoMode
          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
          : 'bg-amber-50/70 border-amber-200 text-amber-900'
      }`}>
        <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-bold">
            Operating Source Mode:{' '}
            <span className="underline uppercase">
              {isDemoMode ? 'Client-Side Simulation / Demo Mode' : device.mode || 'HARDWARE'}
            </span>
          </p>
          <p className="opacity-90 leading-relaxed">
            Per academic integrity guidelines, hardware telemetry and simulated data are strictly distinguished.
            {isDemoMode
              ? ' Currently displaying simulated data for interface testing and viva demonstration.'
              : ' Telemetry originates directly from the physical ESP32 microcontroller reading the MQ-2 analog pin.'}
          </p>
        </div>
      </div>

      {/* Primary Device Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Microcontroller</span>
            <Cpu className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-800">ESP32 (38-Pin)</div>
          <div className="mt-2 text-xs text-slate-500">Dual-core Xtensa 240MHz</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Gas/Smoke Sensor</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-800">MQ-2 Analog</div>
          <div className="mt-2 text-xs text-slate-500">12-bit ADC (GPIO 34)</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Wi-Fi Connection</span>
            <Wifi className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-800">{device.wifiSSID}</div>
          <div className="mt-2 text-xs text-slate-500 font-mono">RSSI: {device.wifiSignal} dBm (Good)</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Backend Telemetry</span>
            <Server className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-800">
            {backendConnected ? 'ONLINE' : 'POLLING'}
          </div>
          <div className="mt-2 text-xs text-slate-500">HTTP POST /api/telemetry</div>
        </div>
      </div>

      {/* Hardware Specifications & Connections Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Network & Identity Details */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Radio className="w-4 h-4 text-sky-500" />
            Device Identity & Network Details
          </h3>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Device ID</span>
              <span className="font-mono font-semibold text-slate-800">{device.deviceId}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Assigned IP Address</span>
              <span className="font-mono font-semibold text-slate-800">{device.ipAddress}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Hardware MAC Address</span>
              <span className="font-mono font-semibold text-slate-800">{device.macAddress}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Firmware Build</span>
              <span className="font-mono font-semibold text-slate-800">{device.firmwareVersion}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-500">Local Safety Autonomy</span>
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active (Non-dependent on Wi-Fi)
              </span>
            </div>
          </div>
        </div>

        {/* Physical GPIO Circuit Pinout Map */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            Physical Hardware Pin Mapping
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2 px-3">Component</th>
                  <th className="py-2 px-3">Pin</th>
                  <th className="py-2 px-3">ESP32 Pin</th>
                  <th className="py-2 px-3">Signal Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-800">MQ-2 Gas Sensor</td>
                  <td className="py-2 px-3 font-mono text-slate-500">A0 (Analog Out)</td>
                  <td className="py-2 px-3 font-mono font-semibold text-sky-700">GPIO 34 (ADC1_CH6)</td>
                  <td className="py-2 px-3 text-slate-600">Analog (0–3.3V)</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-800">Visual LED</td>
                  <td className="py-2 px-3 font-mono text-slate-500">Anode (+)</td>
                  <td className="py-2 px-3 font-mono font-semibold text-amber-700">GPIO 2 (Digital Out)</td>
                  <td className="py-2 px-3 text-slate-600">Digital HIGH/LOW</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-800">Audible Buzzer</td>
                  <td className="py-2 px-3 font-mono text-slate-500">Positive (+)</td>
                  <td className="py-2 px-3 font-mono font-semibold text-rose-700">GPIO 4 (Digital Out)</td>
                  <td className="py-2 px-3 text-slate-600">Digital HIGH/LOW</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-800">Power Rails</td>
                  <td className="py-2 px-3 font-mono text-slate-500">VCC / GND</td>
                  <td className="py-2 px-3 font-mono font-semibold text-slate-700">VIN (5V) &amp; GND</td>
                  <td className="py-2 px-3 text-slate-600">Power Supply</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-slate-400 italic">
            * Note: A fan is NOT part of the physical hardware setup.
          </div>
        </div>
      </div>

      {/* ESP32 Telemetry Sample Payload Specification */}
      <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between text-slate-400">
          <span>HTTP POST /api/telemetry Payload Structure</span>
          <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">application/json</span>
        </div>
        <pre className="text-sky-300 overflow-x-auto p-2 bg-slate-950/60 rounded-lg">
{`{
  "deviceId": "ESP32-SMOKE-01",
  "adcValue": 435,          // Raw 12-bit ADC reading (0–4095)
  "voltage": 0.35,          // Proportional analog voltage
  "status": "SAFE",         // SAFE | WARNING | CRITICAL
  "led": false,             // Physical LED state (true = ON)
  "buzzer": false,          // Physical Buzzer state (true = ON)
  "timestamp": "2026-11-23T22:45:00.000Z"
}`}
        </pre>
      </div>
    </div>
  );
};

export default DeviceManagement;
