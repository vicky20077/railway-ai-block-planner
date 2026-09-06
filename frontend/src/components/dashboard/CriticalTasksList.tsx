import React from 'react';
import { ArrowRight, Flame, ShieldCheck, ChevronRight } from 'lucide-react';
import { MaintenanceTask } from '../../services/types';

interface CriticalTasksListProps {
  tasks: MaintenanceTask[];
  onViewAll: () => void;
  onGoToApproval: () => void;
  onSelectTask?: (task: MaintenanceTask) => void;
}

export const CriticalTasksList: React.FC<CriticalTasksListProps> = ({
  tasks,
  onViewAll,
  onGoToApproval,
  onSelectTask
}) => {
  const topTasks = tasks.slice(0, 5);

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
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                Top AI Risk Priority
              </h3>
              <p className="text-[10px] text-slate-400">Ranked by explainable ML urgency</p>
            </div>
          </div>
          <button
            onClick={onViewAll}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
          >
            All Tasks
          </button>
        </div>

        {/* List of Tasks */}
        <div className="space-y-2.5 pt-2">
          {topTasks.map((t, idx) => (
            <div
              key={t.id}
              onClick={() => onSelectTask?.(t)}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all cursor-pointer group shadow-2xs"
            >
              {/* Score Badge */}
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                {t.ai_score}
              </div>

              {/* Task Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                    {t.title}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                  <span className={`px-1.5 py-0.2 rounded font-black border ${getDeptColor(t.department)}`}>
                    {t.department}
                  </span>
                  <span className="truncate">{t.section_name}</span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-slate-100">
        <button
          onClick={onGoToApproval}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Launch Review &amp; Approval Gateway</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
