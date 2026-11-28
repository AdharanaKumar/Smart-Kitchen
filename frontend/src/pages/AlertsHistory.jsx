import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import StatusBadge from '../components/StatusBadge';
import { AlertOctagon, Trash2, Filter, AlertTriangle, ShieldCheck, Flame, Download } from 'lucide-react';

export const AlertsHistory = () => {
  const { alerts, clearAlertHistory } = useSensor();
  const [filter, setFilter] = useState('ALL'); // ALL, CRITICAL, WARNING, SAFE

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'ALL') return true;
    return (alert.status || alert.type) === filter;
  });

  const criticalCount = alerts.filter((a) => (a.status || a.type) === 'CRITICAL').length;
  const warningCount = alerts.filter((a) => (a.status || a.type) === 'WARNING').length;
  const safeCount = alerts.filter((a) => (a.status || a.type) === 'SAFE' || (a.status || a.type) === 'INFO').length;

  const exportAlertsCSV = () => {
    const headers = ['ID', 'Timestamp', 'Status', 'ADC Value', 'Message'];
    const rows = alerts.map((a) => [
      a.id,
      new Date(a.timestamp).toISOString(),
      a.status || a.type,
      a.adcValue || '',
      `"${a.message.replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `smoke_alerts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Alerts & Historical Events</h2>
          <p className="text-xs text-slate-500">
            Log of threshold crossings, state changes, and hardware events
          </p>
        </div>

        <div className="flex items-center gap-2">
          {alerts.length > 0 && (
            <>
              <button
                onClick={exportAlertsCSV}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={clearAlertHistory}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 flex items-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Log</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div
          onClick={() => setFilter('ALL')}
          className={`p-4 rounded-xl border cursor-pointer transition ${
            filter === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase opacity-80">Total Events</span>
            <AlertOctagon className="w-4 h-4 opacity-80" />
          </div>
          <span className="mt-2 text-2xl font-bold block">{alerts.length}</span>
        </div>

        <div
          onClick={() => setFilter('CRITICAL')}
          className={`p-4 rounded-xl border cursor-pointer transition ${
            filter === 'CRITICAL' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white border-slate-200 hover:bg-rose-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase opacity-80">Critical Alerts</span>
            <Flame className="w-4 h-4 opacity-80" />
          </div>
          <span className="mt-2 text-2xl font-bold block">{criticalCount}</span>
        </div>

        <div
          onClick={() => setFilter('WARNING')}
          className={`p-4 rounded-xl border cursor-pointer transition ${
            filter === 'WARNING' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white border-slate-200 hover:bg-amber-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase opacity-80">Warning Alerts</span>
            <AlertTriangle className="w-4 h-4 opacity-80" />
          </div>
          <span className="mt-2 text-2xl font-bold block">{warningCount}</span>
        </div>

        <div
          onClick={() => setFilter('SAFE')}
          className={`p-4 rounded-xl border cursor-pointer transition ${
            filter === 'SAFE' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200 hover:bg-emerald-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase opacity-80">Safe / Restored</span>
            <ShieldCheck className="w-4 h-4 opacity-80" />
          </div>
          <span className="mt-2 text-2xl font-bold block">{safeCount}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 text-xs">
        <Filter className="w-3.5 h-3.5 text-slate-400" />
        <span className="font-semibold text-slate-500">Filter View:</span>
        {['ALL', 'CRITICAL', 'WARNING', 'SAFE'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-2.5 py-1 rounded-md font-medium transition ${
              filter === f
                ? 'bg-slate-800 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alerts Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Sensor ADC</th>
                <th className="px-5 py-3.5">Event Description</th>
                <th className="px-5 py-3.5 text-right">Physical Safety Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAlerts.map((alert) => {
                const st = alert.status || alert.type;
                return (
                  <tr key={alert.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <StatusBadge status={st} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-600 whitespace-nowrap">
                      {new Date(alert.timestamp).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-800">
                      {alert.adcValue !== undefined ? alert.adcValue : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 max-w-md">
                      {alert.message}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {st === 'CRITICAL' ? (
                        <span className="px-2 py-1 rounded bg-rose-100 text-rose-800 font-bold text-[11px]">
                          LED: ON &bull; BUZZER: ON
                        </span>
                      ) : st === 'WARNING' ? (
                        <span className="px-2 py-1 rounded bg-amber-100 text-amber-800 font-bold text-[11px]">
                          LED: ON &bull; BUZZER: OFF
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-slate-100 text-slate-600 font-medium text-[11px]">
                          LED: OFF &bull; BUZZER: OFF
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredAlerts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No alerts matching the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AlertsHistory;
