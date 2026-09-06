import React from 'react';
import { RotateCw, Activity, Wifi } from 'lucide-react';

interface SystemHealthProps {
  healthData?: {
    all_systems_operational: boolean;
    last_updated: string;
    systems: {
      name: string;
      label: string;
      status: string;
      active_sensors?: number;
      active_trains?: number;
      ping_ms: number;
    }[];
  };
  onRefresh?: () => void;
}

export const SystemHealth: React.FC<SystemHealthProps> = ({
  healthData,
  onRefresh
}) => {
  const systems = healthData?.systems || [
    { name: 'TMS', label: 'Track Telemetry', status: 'Active', ping_ms: 14 },
    { name: 'SMMS', label: 'Signal Telemetry', status: 'Active', ping_ms: 18 },
    { name: 'TDMS', label: 'OHE Traction', status: 'Active', ping_ms: 12 },
    { name: 'COA', label: 'Corridor Traffic', status: 'Active', ping_ms: 9 },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Department Feeds Status
              </h3>
              <p className="text-xs text-slate-500">Live data connectivity mesh</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>All Live</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {systems.map((sys) => (
            <div
              key={sys.name}
              className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-1"
            >
              <p className="text-xs font-bold text-slate-900">{sys.name}</p>
              <p className="text-[10px] text-slate-500 font-medium truncate">{sys.label}</p>
              <div className="flex items-center justify-center gap-1 text-[10px] font-mono text-emerald-700">
                <Wifi className="w-2.5 h-2.5 text-emerald-500" />
                <span className="font-bold">{sys.ping_ms}ms</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 mt-3">
        <span className="font-mono">Central Railway • Mumbai Division</span>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1 text-slate-600 hover:text-blue-600 font-semibold transition-colors cursor-pointer"
          title="Poll latest sensor stream"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Sync Feeds</span>
        </button>
      </div>
    </div>
  );
};
