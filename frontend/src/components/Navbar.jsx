import React from 'react';
import { useSensor } from '../context/SensorContext';
import { Flame, RefreshCw, Radio, Wifi, WifiOff, Play, Pause } from 'lucide-react';

export const Navbar = () => {
  const { backendConnected, isDemoMode, setIsDemoMode, lastUpdated, refreshData } = useSensor();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-200">
            <Flame className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              Smart Smoke Detection & Automated Safety System
            </h1>
            <p className="text-xs text-slate-500 hidden sm:block">
              ESP32 &bull; MQ-2 Gas Sensor &bull; LED & Buzzer Safety Module
            </p>
          </div>
        </div>

        {/* Live Status & Controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Demo mode switch button */}
          <button
            onClick={() => setIsDemoMode(!isDemoMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              isDemoMode
                ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="Toggle client-side demonstration data generator"
          >
            {isDemoMode ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isDemoMode ? 'Demo Mode Active' : 'Enable Demo Mode'}</span>
          </button>

          {/* Backend Connection Indicator */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
              backendConnected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : isDemoMode
                ? 'bg-purple-50 text-purple-700 border-purple-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {backendConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden md:inline">Backend API:</span>
                <span className="font-semibold">Connected</span>
              </>
            ) : isDemoMode ? (
              <>
                <Radio className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                <span className="hidden md:inline">Mode:</span>
                <span className="font-semibold">Simulated Feed</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden md:inline">Backend:</span>
                <span className="font-semibold">Connecting...</span>
              </>
            )}
          </div>

          {/* Refresh button */}
          <button
            onClick={refreshData}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
            title={`Last refreshed: ${lastUpdated.toLocaleTimeString()}`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
