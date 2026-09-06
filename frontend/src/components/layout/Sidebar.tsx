import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  AlertTriangle,
  TrainTrack,
  Cpu,
  CalendarDays,
  ShieldCheck,
  FileSearch,
  BarChart3,
  Train
} from 'lucide-react';

export type TabId =
  | 'dashboard'
  | 'tasks'
  | 'urgent'
  | 'corridor'
  | 'optimization'
  | 'schedule'
  | 'approval'
  | 'audit'
  | 'reports';

interface SidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  criticalCount: number;
  pendingApprovalsCount?: number;
}

interface MenuItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: 'red' | 'amber';
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  criticalCount,
  pendingApprovalsCount = 1
}) => {
  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Maintenance Tasks', icon: ClipboardList },
    {
      id: 'urgent',
      label: 'Urgent Tasks',
      icon: AlertTriangle,
      badge: criticalCount,
      badgeColor: 'red'
    },
    { id: 'corridor', label: 'Train & Corridor', icon: TrainTrack },
    { id: 'optimization', label: 'Block Planning', icon: Cpu },
    { id: 'schedule', label: 'Timetable', icon: CalendarDays },
    {
      id: 'approval',
      label: 'Approvals',
      icon: ShieldCheck,
      badge: pendingApprovalsCount,
      badgeColor: 'amber'
    },
    { id: 'audit', label: 'Safety History', icon: FileSearch },
    { id: 'reports', label: 'Reports', icon: BarChart3 }
  ];

  return (
    <aside className="w-64 bg-[#0F172A] text-slate-300 flex flex-col shrink-0 select-none min-h-screen border-r border-slate-800 shadow-xl relative z-20">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-slate-800/80 bg-[#0B1120]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <Train className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-white font-bold text-sm tracking-tight">AI Block Planner</span>
            </div>
            <p className="text-slate-400 text-[11px] font-medium truncate">
              Central Railway • Mumbai
            </p>
          </div>
        </div>
      </div>

      {/* Simplified Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.badge && item.badge > 0 ? (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : item.badgeColor === 'red'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Control Room Division Status Footer */}
      <div className="p-3 m-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-bold text-slate-200">Control Room Live</span>
          </div>
          <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
            12ms
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 text-[9px] font-mono text-center pt-1 border-t border-slate-800">
          <span className="bg-slate-800/80 text-slate-300 py-0.5 rounded font-medium">TMS</span>
          <span className="bg-slate-800/80 text-slate-300 py-0.5 rounded font-medium">SMMS</span>
          <span className="bg-slate-800/80 text-slate-300 py-0.5 rounded font-medium">TDMS</span>
          <span className="bg-slate-800/80 text-slate-300 py-0.5 rounded font-medium">COA</span>
        </div>
      </div>
    </aside>
  );
};
