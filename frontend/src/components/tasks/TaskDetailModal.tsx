import React from 'react';
import {
  X,
  Target,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Zap,
  CheckCircle2,
  Sliders,
  Cpu,
  ArrowRight
} from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts';
import { MaintenanceTask } from '../../services/types';

interface TaskDetailModalProps {
  task: MaintenanceTask | null;
  onClose: () => void;
  onGoToOptimize?: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  onClose,
  onGoToOptimize
}) => {
  if (!task) return null;

  const breakdown = task.score_breakdown || {
    criticality: 28.5,
    severity: 25.0,
    urgency: 18.5,
    overdue_penalty: 12.0,
    safety_risk: 7.0,
    operational_impact: 5.0,
    explanation: 'High priority defect impacting railway corridor operations.'
  };

  const radarData = [
    { subject: 'Criticality', value: breakdown.criticality, fullMark: 30 },
    { subject: 'Severity', value: breakdown.severity, fullMark: 25 },
    { subject: 'Urgency', value: breakdown.urgency, fullMark: 20 },
    { subject: 'Overdue Penalty', value: breakdown.overdue_penalty, fullMark: 15 },
    { subject: 'Safety Risk', value: breakdown.safety_risk, fullMark: 10 },
    { subject: 'Operational Impact', value: breakdown.operational_impact, fullMark: 10 },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md shadow-red-500/20">
              {task.ai_score}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-red-100 text-red-700">
                  {task.priority} Priority
                </span>
                <span className="text-xs font-mono text-slate-400">{task.id}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                  {task.department} ({task.dept_label})
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                {task.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-4 space-y-5 text-xs">
          {/* AI Explanation Banner */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-slate-800">
            <div className="flex items-center gap-2 mb-1 text-blue-700 font-bold">
              <Cpu className="w-4 h-4" />
              <span>Scikit-Learn Explainable Priority Attribution</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {breakdown.explanation}
            </p>
          </div>

          {/* Radar Chart & 6 Factor Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50/70 p-4 rounded-xl border border-slate-100">
            {/* Radar Chart */}
            <div className="h-48 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="65%" data={radarData}>
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 9, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 30]} tick={false} axisLine={false} />
                  <Radar
                    name="Task Parameters"
                    dataKey="value"
                    stroke="#EF4444"
                    fill="#EF4444"
                    fillOpacity={0.4}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Factor Bars */}
            <div className="space-y-2">
              {[
                { label: 'Track Criticality', val: breakdown.criticality, max: 30, color: 'bg-red-500' },
                { label: 'Defect Severity', val: breakdown.severity, max: 25, color: 'bg-orange-500' },
                { label: 'Urgency Threshold', val: breakdown.urgency, max: 20, color: 'bg-amber-500' },
                { label: 'Overdue Days Penalty', val: breakdown.overdue_penalty, max: 15, color: 'bg-rose-500' },
                { label: 'Safety & Derailment Risk', val: breakdown.safety_risk, max: 10, color: 'bg-purple-500' },
                { label: 'Operational Impact', val: breakdown.operational_impact, max: 10, color: 'bg-blue-500' },
              ].map((f) => (
                <div key={f.label} className="space-y-0.5">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                    <span>{f.label}</span>
                    <span className="font-mono text-slate-900 font-bold">
                      +{f.val} <span className="text-slate-400 font-normal">/ {f.max}</span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${f.color} rounded-full`}
                      style={{ width: `${(f.val / f.max) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Operational Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Section & Line</p>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{task.section_name}</p>
              <p className="text-[11px] text-slate-500 font-mono">{task.track}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Location</p>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{task.location_km}</p>
              <p className="text-[11px] text-slate-500">{task.speed_restriction_kmph ? `TSR: ${task.speed_restriction_kmph} km/h` : 'No Caution'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Duration & Block</p>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{task.estimated_duration_hrs} Hours</p>
              <p className="text-[11px] text-slate-500">{task.required_block_type} Block</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Track Machine</p>
              <p className="font-bold text-slate-800 text-xs mt-0.5">{task.machine_required || 'Manual Gang'}</p>
              <p className="text-[11px] text-slate-500 font-mono">Due: {task.due_date}</p>
            </div>
          </div>

          {/* Raw IoT Sensor Telemetry if available */}
          {task.raw_telemetry && (
            <div className="p-3 bg-slate-900 text-slate-200 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                  ● Raw IoT Telemetry Stream
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Source: {task.source_system}</span>
              </div>
              <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto">
                {JSON.stringify(task.raw_telemetry, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold rounded-xl hover:bg-slate-100 transition-colors text-xs"
          >
            Close
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onGoToOptimize?.();
              }}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all text-xs"
            >
              <span>Schedule in OR-Tools Optimizer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
