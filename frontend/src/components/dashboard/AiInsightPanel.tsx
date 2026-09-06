import React, { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { MaintenanceTask } from '../../services/types';

interface AiInsightPanelProps {
  tasks: MaintenanceTask[];
  onExploreMore?: () => void;
  onSelectTask?: (task: MaintenanceTask) => void;
}

export const AiInsightPanel: React.FC<AiInsightPanelProps> = ({
  tasks,
  onExploreMore,
  onSelectTask
}) => {
  const topTask = tasks[0];
  const [selectedTaskIndex, setSelectedTaskIndex] = useState(0);

  const activeTask = tasks[selectedTaskIndex] || topTask;

  // Plain-language explanation builder
  const getPlainExplanation = (task?: MaintenanceTask) => {
    if (!task) {
      return "High urgency because the task affects OHE safety, has exceeded its target date, and has a high operational impact.";
    }

    if (task.score_breakdown?.explanation) {
      return task.score_breakdown.explanation;
    }

    if (task.department === 'TDMS') {
      return "High urgency because the task affects OHE catenary safety on high-voltage lines, has exceeded its statutory target date, and risks pantograph entanglement.";
    }
    if (task.department === 'TMS') {
      return "High urgency because severe rail wear and ultrasonic crack detection indicate imminent track fracture risk on heavy passenger corridors.";
    }
    if (task.department === 'SMMS') {
      return "High urgency because signal head failure requires manual pilot operations, causing significant line delays and safety vulnerability.";
    }

    return "High urgency because the task affects mainline safety, has exceeded its target date, and has a high operational impact.";
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <span>🤖 Why is this urgent?</span>
              </h3>
              <p className="text-xs text-slate-500">
                Plain-language safety &amp; risk explanation
              </p>
            </div>
          </div>
          {onExploreMore && (
            <button
              onClick={onExploreMore}
              className="text-xs font-semibold text-purple-700 hover:text-purple-800 hover:underline cursor-pointer"
            >
              Learn More
            </button>
          )}
        </div>

        {/* Task selector tabs (top 3 urgent) */}
        {tasks.length > 1 && (
          <div className="flex items-center gap-1.5 mb-3 bg-slate-100 p-1 rounded-lg">
            {tasks.slice(0, 3).map((t, idx) => (
              <button
                key={t.id}
                onClick={() => setSelectedTaskIndex(idx)}
                className={`flex-1 py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                  selectedTaskIndex === idx
                    ? 'bg-white text-purple-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.title.split('–')[0].trim()} ({t.ai_score})
              </button>
            ))}
          </div>
        )}

        {/* Highlight Card */}
        {activeTask && (
          <div className="bg-purple-50/70 border border-purple-200/80 rounded-lg p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-950">
                {activeTask.title}
              </span>
              <span className="text-xs font-bold text-purple-800 bg-white px-2 py-0.5 rounded border border-purple-200">
                Urgency: {activeTask.ai_score}
              </span>
            </div>

            <p className="text-xs text-purple-900 leading-relaxed font-medium">
              "{getPlainExplanation(activeTask)}"
            </p>

            {/* Quick 3 Plain Factors */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-purple-200/60 text-[11px]">
              <div className="bg-white/80 p-2 rounded border border-purple-100">
                <span className="text-slate-500 block text-[10px]">Safety Risk</span>
                <span className="font-bold text-red-700">Critical (High)</span>
              </div>
              <div className="bg-white/80 p-2 rounded border border-purple-100">
                <span className="text-slate-500 block text-[10px]">Overdue Status</span>
                <span className="font-bold text-amber-700">
                  {activeTask.is_overdue ? `${activeTask.overdue_days} Days Past` : 'Target Today'}
                </span>
              </div>
              <div className="bg-white/80 p-2 rounded border border-purple-100">
                <span className="text-slate-500 block text-[10px]">Traffic Impact</span>
                <span className="font-bold text-slate-800">Mainline Ghat</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action footer */}
      {activeTask && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>AI recommends scheduling in tonight's shadow block</span>
          </span>
          {onSelectTask && (
            <button
              onClick={() => onSelectTask(activeTask)}
              className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
            >
              <span>Review Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
