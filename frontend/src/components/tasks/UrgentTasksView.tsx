import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Filter,
  ArrowRight,
  ShieldCheck,
  Search,
  Sparkles,
  Train
} from 'lucide-react';
import { MaintenanceTask } from '../../services/types';

interface UrgentTasksViewProps {
  tasks: MaintenanceTask[];
  onSelectTask: (task: MaintenanceTask) => void;
  onGoToApproval: () => void;
  onGoToPlanning: () => void;
}

export const UrgentTasksView: React.FC<UrgentTasksViewProps> = ({
  tasks,
  onSelectTask,
  onGoToApproval,
  onGoToPlanning,
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter urgent/critical or overdue tasks
  const urgentTasks = useMemo(() => {
    return tasks
      .filter((t) => t.priority === 'CRITICAL' || t.is_overdue || t.ai_score >= 80)
      .filter((t) => selectedDept === 'ALL' || t.department === selectedDept)
      .filter((t) =>
        searchQuery === '' ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.section_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.ai_score - a.ai_score);
  }, [tasks, selectedDept, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-red-950">
              Urgent Safety Tasks • Officer Triage
            </h2>
            <p className="text-xs text-red-700">
              High-urgency track, signaling, and traction maintenance requiring immediate block sanction
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onGoToPlanning}
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs border border-slate-300 shadow-xs cursor-pointer"
          >
            Auto-Bundle in Block Planning
          </button>
          <button
            onClick={onGoToApproval}
            className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <span>Proceed to Approvals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        {/* Department tabs */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'ALL', label: 'All Urgent' },
            { id: 'TMS', label: 'Track (TMS)' },
            { id: 'SMMS', label: 'Signal (SMMS)' },
            { id: 'TDMS', label: 'Traction (TDMS)' },
          ].map((dept) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                selectedDept === dept.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {dept.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search urgent tasks..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {urgentTasks.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800">No urgent tasks matching your filter</p>
            <p className="text-xs text-slate-500 mt-1">All safety critical items in this category have been scheduled or resolved.</p>
          </div>
        ) : (
          urgentTasks.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-xl border border-slate-200 p-4 hover:border-slate-300 shadow-xs transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                {/* Left: Info */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                      URGENCY: {t.ai_score}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {t.department}
                    </span>
                    {t.is_overdue && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="w-3 h-3" />
                        {t.overdue_days} Days Overdue
                      </span>
                    )}
                    <span className="text-xs font-mono text-slate-400">ID: {t.id}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    {t.title}
                  </h3>

                  <p className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-semibold text-slate-700">{t.section_name}</span>
                    <span className="text-slate-300">•</span>
                    <span>Track: {t.track}</span>
                    <span className="text-slate-300">•</span>
                    <span>Est Duration: {t.estimated_duration_hrs} hrs</span>
                    <span className="text-slate-300">•</span>
                    <span>Block: {t.required_block_type} Block</span>
                  </p>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onSelectTask(t)}
                    className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer shadow-xs"
                  >
                    Review Task
                  </button>
                </div>
              </div>

              {/* Plain-Language Reason */}
              {t.score_breakdown?.explanation && (
                <div className="bg-purple-50/60 border border-purple-100 rounded-lg p-3 text-xs text-purple-950 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-purple-900 mr-1">Why this is urgent:</span>
                    <span>{t.score_breakdown.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
