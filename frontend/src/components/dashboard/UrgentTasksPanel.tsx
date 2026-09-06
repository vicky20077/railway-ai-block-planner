import React from 'react';
import { AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import { MaintenanceTask } from '../../services/types';

interface UrgentTasksPanelProps {
  tasks: MaintenanceTask[];
  onViewAll: () => void;
  onSelectTask?: (task: MaintenanceTask) => void;
}

export const UrgentTasksPanel: React.FC<UrgentTasksPanelProps> = ({
  tasks,
  onViewAll,
  onSelectTask
}) => {
  // Take top urgent/critical tasks
  const urgentTasks = tasks.slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Urgent Tasks
              </h3>
              <p className="text-xs text-slate-500">
                Requires immediate officer sign-off &amp; safety action
              </p>
            </div>
          </div>
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
          >
            <span>View All ({tasks.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Task Cards List */}
        <div className="space-y-2.5">
          {urgentTasks.map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 transition-colors flex items-center justify-between gap-3"
            >
              {/* Left Details */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-xs text-slate-900 truncate">
                    {t.title}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="font-medium text-slate-600">
                    {t.section_name}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="font-semibold text-red-700 flex items-center gap-1">
                    <span>Urgency:</span>
                    <span className="font-bold">{t.ai_score}</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                    {t.is_overdue ? `${t.overdue_days}d Overdue` : 'Critical'}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectTask?.(t)}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shrink-0 shadow-xs cursor-pointer"
              >
                Review
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer hint */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5 text-slate-600">
          <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
          <span>All urgent tasks ranked by safety impact</span>
        </span>
        <button
          onClick={onViewAll}
          className="font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
        >
          Open Urgent Triage →
        </button>
      </div>
    </div>
  );
};
