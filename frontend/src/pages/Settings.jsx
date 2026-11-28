import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { Settings as SettingsIcon, Save, RotateCcw, AlertTriangle, Check, Shield } from 'lucide-react';

export const Settings = () => {
  const { settings, updateThresholdSettings } = useSensor();

  const [warningThreshold, setWarningThreshold] = useState(settings.warningThreshold);
  const [criticalThreshold, setCriticalThreshold] = useState(settings.criticalThreshold);
  const [pollInterval, setPollInterval] = useState(settings.pollInterval || 3000);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setValidationError('');

    const warn = Number(warningThreshold);
    const crit = Number(criticalThreshold);

    if (isNaN(warn) || warn < 100 || warn > 3900) {
      setValidationError('Warning threshold must be between 100 and 3900 ADC counts.');
      return;
    }

    if (isNaN(crit) || crit <= warn || crit > 4095) {
      setValidationError('Critical threshold must be greater than Warning threshold and at most 4095.');
      return;
    }

    updateThresholdSettings({
      warningThreshold: warn,
      criticalThreshold: crit,
      pollInterval: Number(pollInterval),
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleResetDefaults = () => {
    setWarningThreshold(1500);
    setCriticalThreshold(2800);
    setPollInterval(3000);
    setValidationError('');
  };

  const warnPct = ((warningThreshold / 4095) * 100).toFixed(1);
  const critPct = ((criticalThreshold / 4095) * 100).toFixed(1);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">System Configuration & Threshold Settings</h2>
        <p className="text-xs text-slate-500">
          Configure ADC thresholds that govern automated LED and Buzzer activation
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Threshold configuration successfully updated and saved!</span>
        </div>
      )}

      {validationError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Threshold Configuration Form */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100 text-slate-800 font-bold text-sm">
          <SettingsIcon className="w-4 h-4 text-sky-500" />
          <span>Detection Threshold Parameters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Warning Threshold */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-700">
              Warning Threshold (ADC Counts)
            </label>
            <div className="relative">
              <input
                type="number"
                min="100"
                max="3900"
                value={warningThreshold}
                onChange={(e) => setWarningThreshold(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-mono font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium">ADC</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Values above this trigger <span className="font-semibold text-amber-600">WARNING</span> state (LED ON, Buzzer OFF).
            </p>
          </div>

          {/* Critical Threshold */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-rose-700">
              Critical Threshold (ADC Counts)
            </label>
            <div className="relative">
              <input
                type="number"
                min="200"
                max="4095"
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-mono font-bold focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium">ADC</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Values above this trigger <span className="font-semibold text-rose-600">CRITICAL</span> state (LED ON, Buzzer ON).
            </p>
          </div>
        </div>

        {/* Polling Rate */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Telemetry Dashboard Polling Interval (ms)
          </label>
          <div className="w-full md:w-64 relative">
            <input
              type="number"
              step="500"
              min="1000"
              max="10000"
              value={pollInterval}
              onChange={(e) => setPollInterval(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-slate-300 text-slate-900 font-mono text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none transition"
            />
            <span className="absolute right-3.5 top-2 text-xs text-slate-400 font-medium">ms</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Standard: 3000ms (3 seconds) for live monitoring.
          </p>
        </div>

        {/* Live Threshold Partition Preview */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
          <span className="text-xs font-bold text-slate-700 block">Dynamic Range Partition Preview</span>
          
          <div className="h-7 rounded-lg overflow-hidden flex text-[10px] font-bold text-center">
            <div
              style={{ width: `${warnPct}%` }}
              className="bg-emerald-500 text-white flex items-center justify-center transition-all duration-300"
            >
              SAFE: 0 – {warningThreshold}
            </div>
            <div
              style={{ width: `${critPct - warnPct}%` }}
              className="bg-amber-500 text-white flex items-center justify-center transition-all duration-300"
            >
              WARN: {warningThreshold} – {criticalThreshold}
            </div>
            <div
              style={{ width: `${100 - critPct}%` }}
              className="bg-rose-500 text-white flex items-center justify-center transition-all duration-300"
            >
              CRIT: &ge; {criticalThreshold}
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-500 font-mono">
            <span>0</span>
            <span>Warning: {warningThreshold}</span>
            <span>Critical: {criticalThreshold}</span>
            <span>4095</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults (1500 / 2800)</span>
          </button>

          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-bold rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm flex items-center gap-2 transition"
          >
            <Save className="w-4 h-4" />
            <span>Save Thresholds</span>
          </button>
        </div>
      </form>

      {/* Safety Logic Architecture Note */}
      <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-xs space-y-2">
        <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-emerald-600" />
          Autonomous Local Logic Specification
        </h4>
        <p className="text-xs text-slate-500 leading-relaxed">
          The ESP32 microcontroller continuously evaluates these thresholds locally inside its firmware loop.
          Even if Wi-Fi or the backend service is offline, the physical LED and Buzzer act immediately on threshold violations.
        </p>
      </div>
    </div>
  );
};

export default Settings;
