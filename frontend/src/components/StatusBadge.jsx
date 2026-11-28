import React from 'react';
import { ShieldCheck, AlertTriangle, Flame } from 'lucide-react';

export const StatusBadge = ({ status, size = 'md' }) => {
  const normalized = (status || 'SAFE').toUpperCase();

  const configs = {
    SAFE: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      dot: 'bg-emerald-500',
      icon: ShieldCheck,
      text: 'SAFE',
      sub: 'Smoke levels normal',
    },
    WARNING: {
      bg: 'bg-amber-50 border-amber-200 text-amber-700',
      dot: 'bg-amber-500 animate-pulse',
      icon: AlertTriangle,
      text: 'WARNING',
      sub: 'Elevated smoke detected',
    },
    CRITICAL: {
      bg: 'bg-rose-50 border-rose-300 text-rose-700',
      dot: 'bg-rose-600 animate-ping',
      icon: Flame,
      text: 'CRITICAL',
      sub: 'Hazardous smoke detected',
    },
  };

  const config = configs[normalized] || configs.SAFE;
  const Icon = config.icon;

  if (size === 'lg') {
    return (
      <div className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-xl border ${config.bg} font-semibold transition-all duration-300 shadow-sm`}>
        <span className="relative flex h-3.5 w-3.5">
          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dot}`} />
          <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${config.dot}`} />
        </span>
        <Icon className="w-6 h-6 stroke-[2.2]" />
        <div className="flex flex-col text-left">
          <span className="text-base tracking-wide uppercase font-bold">{config.text}</span>
          <span className="text-xs font-normal opacity-80">{config.sub}</span>
        </div>
      </div>
    );
  }

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg}`}>
        <span className={`w-2 h-2 rounded-full ${config.dot}`} />
        <span>{config.text}</span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border ${config.bg} text-sm font-semibold shadow-xs`}>
      <span className={`w-2.5 h-2.5 rounded-full ${config.dot}`} />
      <Icon className="w-4 h-4" />
      <span>{config.text}</span>
    </div>
  );
};

export default StatusBadge;
