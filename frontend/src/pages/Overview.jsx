import React from 'react';
import { useSensor } from '../context/SensorContext';
import StatusBadge from '../components/StatusBadge';
import ActuatorIndicator from '../components/ActuatorIndicator';
import MetricCard from '../components/MetricCard';
import { Activity, Zap, Cpu, Bell, Shield, Info, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Overview = () => {
  const { latestReading, settings, alerts, device, triggerSimulationLevel } = useSensor();

  const isSafe = latestReading.status === 'SAFE';
  const isWarning = latestReading.status === 'WARNING';
  const isCritical = latestReading.status === 'CRITICAL';

  // Calculate percentage along 0 - 4095 ADC scale
  const adcPercentage = Math.min(100, Math.max(0, (latestReading.adcValue / 4095) * 100)).toFixed(1);
  const warnPct = ((settings.warningThreshold / 4095) * 100).toFixed(1);
  const critPct = ((settings.criticalThreshold / 4095) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Top Banner: System State */}
      <div className={`p-6 rounded-2xl border transition-all duration-300 ${
        isCritical
          ? 'bg-rose-50/90 border-rose-300 shadow-md shadow-rose-100'
          : isWarning
          ? 'bg-amber-50/90 border-amber-300 shadow-md shadow-amber-100'
          : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                System Safety Assessment
              </span>
              <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono">
                Device: {device.deviceId}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={latestReading.status} size="lg" />
            </div>
            <p className="text-sm text-slate-600 max-w-2xl">
              {isCritical && (
                <span className="text-rose-700 font-medium">
                  Dangerous smoke levels detected exceeding critical threshold ({settings.criticalThreshold}).
                  Physical LED is active and audible Buzzer alert is sounding.
                </span>
              )}
              {isWarning && (
                <span className="text-amber-700 font-medium">
                  Elevated smoke levels detected between warning ({settings.warningThreshold}) and critical thresholds.
                  Physical LED indicator is active. Buzzer remains silent.
                </span>
              )}
              {isSafe && (
                <span className="text-slate-600">
                  Ambient air quality is normal. MQ-2 raw ADC value is safely below the warning threshold ({settings.warningThreshold}).
                  All safety actuators remain idle.
                </span>
              )}
            </p>
          </div>

          {/* Quick interactive test controls for demo/viva */}
          <div className="bg-white/80 backdrop-blur-xs p-3 rounded-xl border border-slate-200/80 shadow-xs space-y-2 self-start md:self-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Viva / Demo Simulation Test:
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => triggerSimulationLevel('SAFE')}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 transition"
              >
                Safe
              </button>
              <button
                onClick={() => triggerSimulationLevel('WARNING')}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 transition"
              >
                Warning
              </button>
              <button
                onClick={() => triggerSimulationLevel('CRITICAL')}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 transition"
              >
                Critical
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Raw Sensor ADC"
          value={latestReading.adcValue}
          unit="/ 4095"
          subtitle="ESP32 12-bit ADC reading"
          icon={Activity}
          color={isCritical ? 'rose' : isWarning ? 'amber' : 'blue'}
          trend={`${adcPercentage}% of full-scale`}
        />

        <MetricCard
          title="Sensor Voltage"
          value={latestReading.voltage}
          unit="V"
          subtitle="Proportional analog voltage (0–3.3V)"
          icon={Zap}
          color="amber"
          trend={`${((latestReading.voltage / 3.3) * 100).toFixed(0)}% ref voltage`}
        />

        <MetricCard
          title="ESP32 Device Status"
          value={device.status}
          subtitle={`IP: ${device.ipAddress}`}
          icon={Cpu}
          color="emerald"
          trend={`Signal: ${device.wifiSignal} dBm`}
        />

        <MetricCard
          title="Active Alerts"
          value={alerts.length}
          subtitle="Recorded safety events"
          icon={Bell}
          color={alerts.length > 0 ? 'purple' : 'blue'}
          trend="Real-time log"
        />
      </div>

      {/* Physical Actuators Section (LED + Buzzer ONLY - NO Fan) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
            <Shield className="w-4 h-4 text-slate-400" />
            Physical Actuators Status (ESP32 Outputs)
          </h3>
          <span className="text-xs text-slate-400">
            Autonomous local response &bull; No internet dependency
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ActuatorIndicator
            type="led"
            active={latestReading.led}
            label="Visual LED Indicator (GPIO 2)"
            subtitle="Triggered on WARNING and CRITICAL states"
          />

          <ActuatorIndicator
            type="buzzer"
            active={latestReading.buzzer}
            label="Audible Buzzer Alert (GPIO 4)"
            subtitle="Triggered exclusively on CRITICAL state"
          />
        </div>
      </div>

      {/* Threshold Range Visualizer Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Threshold Reference Spectrum</h3>
            <p className="text-xs text-slate-500">
              Live ADC reading mapped against configurable safety brackets
            </p>
          </div>
          <Link
            to="/settings"
            className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
          >
            Adjust Thresholds <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Multi-segment threshold progress bar */}
        <div className="space-y-2">
          <div className="relative h-6 bg-slate-100 rounded-lg overflow-hidden flex">
            {/* Safe zone */}
            <div
              style={{ width: `${warnPct}%` }}
              className="bg-emerald-200 flex items-center justify-center text-[10px] font-bold text-emerald-800"
            >
              SAFE (&lt; {settings.warningThreshold})
            </div>
            {/* Warning zone */}
            <div
              style={{ width: `${critPct - warnPct}%` }}
              className="bg-amber-200 flex items-center justify-center text-[10px] font-bold text-amber-800"
            >
              WARNING
            </div>
            {/* Critical zone */}
            <div
              style={{ width: `${100 - critPct}%` }}
              className="bg-rose-200 flex items-center justify-center text-[10px] font-bold text-rose-800"
            >
              CRITICAL (&ge; {settings.criticalThreshold})
            </div>

            {/* Current ADC Pointer Marker */}
            <div
              style={{ left: `${adcPercentage}%` }}
              className="absolute top-0 bottom-0 w-1 bg-slate-900 shadow-md transition-all duration-300 z-10"
            />
          </div>

          <div className="flex justify-between text-xs text-slate-500 font-mono">
            <span>0 (Min)</span>
            <span>Warning: {settings.warningThreshold}</span>
            <span>Critical: {settings.criticalThreshold}</span>
            <span>4095 (Max)</span>
          </div>
        </div>

        <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <span>
            <strong>Technical Note:</strong> The system utilizes uncalibrated raw 12-bit ADC values (0–4095) directly from the MQ-2 sensor.
            Values are proportional to gas concentration and ambient baseline, avoiding premature PPM conversion without laboratory gas calibration.
          </span>
        </div>
      </div>

      {/* Recent Alerts Quick View */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Recent Safety Alerts</h3>
          <Link
            to="/alerts"
            className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
          >
            View Full History <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {alerts.slice(0, 4).map((alt) => (
            <div key={alt.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <StatusBadge status={alt.status || alt.type} size="sm" />
                <span className="text-sm text-slate-700">{alt.message}</span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs text-slate-400 font-mono">
                  {new Date(alt.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
          {alerts.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">
              No alerts recorded. System operating in nominal conditions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;
