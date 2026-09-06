import React from 'react';
import { AlertCircle, ArrowRight, ClipboardList, ShieldAlert } from 'lucide-react';
import { MaintenanceTask } from '../../services/types';

interface RecentCriticalTasksProps {
  tasks: MaintenanceTask[];
  onViewAll: () => void;
  onViewOverdue: () => void;
  onSelectTask?: (task: MaintenanceTask) => void;
}

export const RecentCriticalTasks: React.FC<RecentCriticalTasksProps> = ({
  tasks,
  onViewAll,
  onViewOverdue,
  onSelectTask
}) => {
  const getDeptColor = (dept: string) => {
    switch (dept) {
      case 'TMS':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'SMMS':
        return 'bg-purple-50 text-purple-700 border-purple-200/60';
      case 'TDMS':
        return 'bg-blue-50 text-blue-700 border-blue-200/60';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold">
            <ClipboardList className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            Recent Critical Tasks Log
          </h3>
        </div>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
        >
          <span>View All Requisitions</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <th className="pb-2.5 font-extrabold">Requisition</th>
              <th className="pb-2.5 font-extrabold">Department</th>
              <th className="pb-2.5 font-extrabold">Section</th>
              <th className="pb-2.5 font-extrabold text-center">AI Score</th>
              <th className="pb-2.5 font-extrabold">Target Due</th>
              <th className="pb-2.5 font-extrabold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.slice(0, 3).map((t) => (
              <tr
                key={t.id}
                onClick={() => onSelectTask?.(t)}
                className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
              >
                <td className="py-3">
                  <div className="font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors truncate max-w-[220px]">
                    {t.title}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">ID: {t.id}</div>
                </td>
                <td className="py-3">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${getDeptColor(t.department)}`}>
                    {t.department}
                  </span>
                </td>
                <td className="py-3 text-slate-600 font-medium">
                  {t.section_name || t.section_id}
                </td>
                <td className="py-3 text-center">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-600 text-white font-black text-xs shadow-2xs">
                    {t.ai_score}
                  </span>
                </td>
                <td className="py-3 text-slate-600 font-mono text-[11px]">
                  <span className="font-semibold">{t.due_date}</span>
                </td>
                <td className="py-3 text-right">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200 uppercase">
                    Pending
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Overdue Warning Alert Strip */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-red-50 to-amber-50 border border-red-200/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-red-800 font-medium">
          <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
          <span><strong>18 requisitions past statutory target date.</strong> P-Way speed restrictions may be imposed.</span>
        </div>
        <button
          onClick={onViewOverdue}
          className="flex items-center gap-1 text-red-700 font-extrabold hover:text-red-900 text-xs shrink-0 cursor-pointer ml-3"
        >
          <span>Resolve Overdue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
