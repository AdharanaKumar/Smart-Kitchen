import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Activity, AlertOctagon, Cpu, Settings, ShieldAlert } from 'lucide-react';
import { useSensor } from '../context/SensorContext';

export const Sidebar = () => {
  const { latestReading, alerts } = useSensor();

  const navItems = [
    { name: 'Overview', to: '/', icon: LayoutDashboard },
    { name: 'Live Monitoring', to: '/live', icon: Activity },
    { name: 'Alerts & History', to: '/alerts', icon: AlertOctagon, badge: alerts.length },
    { name: 'Device Management', to: '/device', icon: Cpu },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 min-h-[calc(100vh-65px)]">
      <div className="p-4 space-y-6">
        {/* Navigation list */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-200 text-slate-800">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Current State Summary Widget in Sidebar */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Live State</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-600 font-medium">State:</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              latestReading.status === 'CRITICAL'
                ? 'bg-rose-100 text-rose-700'
                : latestReading.status === 'WARNING'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}>
              {latestReading.status}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Raw ADC:</span>
            <span className="font-mono font-semibold text-slate-800">{latestReading.adcValue}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Voltage:</span>
            <span className="font-mono font-semibold text-slate-800">{latestReading.voltage} V</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-2 mb-1 text-slate-700 font-semibold">
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>Automated Safety System</span>
        </div>
        <p className="text-[11px] text-slate-400">
          Raw ADC scale: 0–4095 &bull; Hardware: ESP32 + MQ-2 + LED + Buzzer
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
