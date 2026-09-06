import React from 'react';
import {
  PlusCircle,
  Cpu,
  CalendarDays,
  ShieldCheck,
  FileSearch,
  BarChart3,
  ArrowUpRight
} from 'lucide-react';
import { TabId } from '../layout/Sidebar';

interface QuickActionsProps {
  onNavigate: (tab: TabId) => void;
  onAddTask: () => void;
  onRunOptimization: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onNavigate,
  onAddTask,
  onRunOptimization
}) => {
  const actions = [
    {
      id: 'add_task',
      label: 'Add Requisition',
      desc: 'Ingest defect report',
      icon: <PlusCircle className="w-4 h-4 text-blue-600" />,
      action: onAddTask
    },
    {
      id: 'optimization',
      label: 'Block Planning',
      desc: 'Conflict-free solver',
      icon: <Cpu className="w-4 h-4 text-blue-600" />,
      action: onRunOptimization
    },
    {
      id: 'approval',
      label: 'Approvals',
      desc: 'Officer sign-off gateway',
      icon: <ShieldCheck className="w-4 h-4 text-blue-600" />,
      action: () => onNavigate('approval')
    },
    {
      id: 'schedule',
      label: 'Timetable',
      desc: 'Weekly Gantt & circular',
      icon: <CalendarDays className="w-4 h-4 text-blue-600" />,
      action: () => onNavigate('schedule')
    },
    {
      id: 'audit',
      label: 'Safety History',
      desc: 'Compliance event trail',
      icon: <FileSearch className="w-4 h-4 text-blue-600" />,
      action: () => onNavigate('audit')
    },
    {
      id: 'reports',
      label: 'Reports',
      desc: 'On-time performance',
      icon: <BarChart3 className="w-4 h-4 text-blue-600" />,
      action: () => onNavigate('reports')
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Control Room Shortcuts
            </h3>
            <p className="text-xs text-slate-500">
              Quick access to core operational workflows
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {actions.map((act) => (
            <button
              key={act.id}
              onClick={act.action}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 hover:border-slate-300 flex flex-col justify-between text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="p-1 rounded bg-white shadow-2xs shrink-0 border border-slate-200/60">
                  {act.icon}
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 leading-tight truncate">{act.label}</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">{act.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
