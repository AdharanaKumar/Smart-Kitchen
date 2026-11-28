import React from 'react';

export const MetricCard = ({ title, value, unit, subtitle, icon: Icon, color = 'blue', trend }) => {
  const colorStyles = {
    blue: {
      iconBg: 'bg-sky-50 text-sky-600 border border-sky-100',
      accent: 'border-sky-500',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600 border border-amber-100',
      accent: 'border-amber-500',
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      accent: 'border-emerald-500',
    },
    purple: {
      iconBg: 'bg-purple-50 text-purple-600 border border-purple-100',
      accent: 'border-purple-500',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-600 border border-rose-100',
      accent: 'border-rose-500',
    },
  };

  const currentStyle = colorStyles[color] || colorStyles.blue;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight text-slate-800">{value}</span>
            {unit && <span className="text-sm font-semibold text-slate-400">{unit}</span>}
          </div>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg ${currentStyle.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{subtitle}</span>
        {trend && <span className="font-medium text-slate-600">{trend}</span>}
      </div>
    </div>
  );
};

export default MetricCard;
