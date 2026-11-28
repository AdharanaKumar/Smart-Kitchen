import React from 'react';
import { Lightbulb, Volume2, VolumeX } from 'lucide-react';

export const ActuatorIndicator = ({ type, active, label, subtitle }) => {
  const isLed = type === 'led';

  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 ${
      active 
        ? isLed 
          ? 'bg-amber-50/70 border-amber-300 shadow-sm shadow-amber-100'
          : 'bg-rose-50/70 border-rose-300 shadow-sm shadow-rose-100'
        : 'bg-white border-slate-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-lg flex items-center justify-center transition-all ${
            active
              ? isLed
                ? 'bg-amber-500 text-white shadow-md shadow-amber-300/50'
                : 'bg-rose-500 text-white shadow-md shadow-rose-300/50 animate-pulse'
              : 'bg-slate-100 text-slate-400'
          }`}>
            {isLed ? (
              <Lightbulb className={`w-6 h-6 ${active ? 'fill-amber-100' : ''}`} />
            ) : active ? (
              <Volume2 className="w-6 h-6 animate-bounce" />
            ) : (
              <VolumeX className="w-6 h-6" />
            )}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-800">{label}</h4>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="text-right">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold tracking-wider ${
            active
              ? isLed
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-rose-100 text-rose-800 border border-rose-300'
              : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}>
            {active ? 'ON / ACTIVE' : 'OFF / IDLE'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ActuatorIndicator;
