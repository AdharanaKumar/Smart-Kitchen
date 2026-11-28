import React from 'react';
import { useSensor } from '../context/SensorContext';
import StatusBadge from '../components/StatusBadge';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Activity, Clock, Zap, AlertCircle } from 'lucide-react';

export const LiveMonitoring = () => {
  const { latestReading, history, settings, lastUpdated } = useSensor();

  const isCritical = latestReading.status === 'CRITICAL';
  const isWarning = latestReading.status === 'WARNING';

  // Custom chart tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
          <p className="font-semibold text-slate-300">Time: {label}</p>
          <p className="text-amber-300 font-mono">ADC: {data.adcValue}</p>
          <p className="text-sky-300 font-mono">Voltage: {data.voltage} V</p>
          <p className="text-slate-400">Status: {data.status}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header and Live Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Live Sensor Monitoring</h2>
          <p className="text-xs text-slate-500">
            Real-time telemetry stream from ESP32 &bull; Polling interval ~3 seconds
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
          </div>
          <StatusBadge status={latestReading.status} size="md" />
        </div>
      </div>

      {/* Current Real-Time Sensor Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Instantaneous ADC Value</span>
            <Activity className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{latestReading.adcValue}</span>
            <span className="text-xs text-slate-400 font-medium">/ 4095 counts</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
            <span>Range: 0–4095</span>
            <span className="font-medium text-slate-700">
              {((latestReading.adcValue / 4095) * 100).toFixed(1)}% Full Scale
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Sensor Voltage</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{latestReading.voltage}</span>
            <span className="text-xs text-slate-400 font-medium">Volts DC</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
            <span>Reference: 3.3V</span>
            <span className="font-medium text-slate-700">ADC &times; (3.3 / 4095)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Configured Thresholds</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <span className="text-[11px] text-amber-600 font-medium block">Warning Limit</span>
              <span className="text-xl font-bold font-mono text-slate-800">{settings.warningThreshold}</span>
            </div>
            <div>
              <span className="text-[11px] text-rose-600 font-medium block">Critical Limit</span>
              <span className="text-xl font-bold font-mono text-slate-800">{settings.criticalThreshold}</span>
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Auto-alert thresholds stored in database
          </div>
        </div>
      </div>

      {/* Main Live Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Continuous MQ-2 ADC Time-Series Graph
            </h3>
            <p className="text-xs text-slate-500">
              Live plot with Warning ({settings.warningThreshold}) and Critical ({settings.criticalThreshold}) threshold reference lines
            </p>
          </div>

          {/* Chart legend indicators */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-sky-500 rounded-full" />
              <span className="text-slate-600 font-medium">ADC Reading</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-500 border-b border-dashed border-amber-500" />
              <span className="text-amber-700 font-medium">Warning Ref</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-500 border-b border-dashed border-rose-500" />
              <span className="text-rose-700 font-medium">Critical Ref</span>
            </div>
          </div>
        </div>

        {/* Recharts Container */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                domain={[0, 4095]}
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Threshold Reference Lines */}
              <ReferenceLine
                y={settings.warningThreshold}
                stroke="#f59e0b"
                strokeDasharray="5 5"
                strokeWidth={1.5}
                label={{
                  value: `Warning (${settings.warningThreshold})`,
                  fill: '#d97706',
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />
              <ReferenceLine
                y={settings.criticalThreshold}
                stroke="#ef4444"
                strokeDasharray="5 5"
                strokeWidth={1.5}
                label={{
                  value: `Critical (${settings.criticalThreshold})`,
                  fill: '#dc2626',
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />

              {/* Main Line */}
              <Line
                type="monotone"
                dataKey="adcValue"
                stroke={isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#0284c7'}
                strokeWidth={2.5}
                dot={{ r: 2, fill: '#0284c7' }}
                activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Real-time Telemetry Samples Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Recent Telemetry Samples Log</h3>
          <span className="text-xs text-slate-400">Displaying last {history.length} samples</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Raw ADC (0–4095)</th>
                <th className="px-5 py-3">Calculated Voltage</th>
                <th className="px-5 py-3">Safety State</th>
                <th className="px-5 py-3 text-right">Physical Actuator Expected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...history].reverse().slice(0, 10).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-3 font-mono text-slate-600">{row.time}</td>
                  <td className="px-5 py-3 font-mono font-semibold text-slate-800">{row.adcValue}</td>
                  <td className="px-5 py-3 font-mono text-slate-600">{row.voltage} V</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={row.status} size="sm" />
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600">
                    {row.status === 'CRITICAL' ? (
                      <span className="font-semibold text-rose-700">LED ON &bull; BUZZER ON</span>
                    ) : row.status === 'WARNING' ? (
                      <span className="font-semibold text-amber-700">LED ON &bull; BUZZER OFF</span>
                    ) : (
                      <span className="text-slate-400">LED OFF &bull; BUZZER OFF</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LiveMonitoring;
