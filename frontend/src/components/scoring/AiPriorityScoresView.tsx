import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sliders,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Info,
  ArrowRight,
  ChevronRight,
  Zap,
  AlertTriangle,
  Clock,
  ShieldAlert,
  BarChart2,
  Activity
} from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { MaintenanceTask } from '../../services/types';
import { api } from '../../services/api';

interface AiPriorityScoresViewProps {
  tasks: MaintenanceTask[];
  onRefresh: () => void;
  onSelectTask: (task: MaintenanceTask) => void;
  onGoToOptimize: () => void;
}

const DEPT_COLORS: Record<string, string> = {
  TMS:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  SMMS: 'bg-purple-50  text-purple-700  border-purple-200',
  TDMS: 'bg-blue-50    text-blue-700    border-blue-200',
  COA:  'bg-amber-50   text-amber-700   border-amber-200',
};

const scoreColor = (score: number) => {
  if (score >= 85) return { bg: 'bg-red-600',    text: 'text-red-600',    bar: '#DC2626', light: 'bg-red-50 border-red-200 text-red-800' };
  if (score >= 65) return { bg: 'bg-amber-500',  text: 'text-amber-600',  bar: '#F59E0B', light: 'bg-amber-50 border-amber-200 text-amber-800' };
  if (score >= 45) return { bg: 'bg-blue-600',   text: 'text-blue-600',   bar: '#2563EB', light: 'bg-blue-50 border-blue-200 text-blue-800' };
  return              { bg: 'bg-emerald-600', text: 'text-emerald-600', bar: '#10B981', light: 'bg-emerald-50 border-emerald-200 text-emerald-800' };
};

const FACTORS = [
  { key: 'criticality',         label: 'Criticality',         max: 30, icon: AlertTriangle, color: '#DC2626' },
  { key: 'severity',            label: 'Severity',            max: 25, icon: ShieldAlert,   color: '#F59E0B' },
  { key: 'urgency',             label: 'Urgency',             max: 20, icon: Clock,         color: '#3B82F6' },
  { key: 'overdue_penalty',     label: 'Overdue Penalty',     max: 15, icon: Zap,           color: '#8B5CF6' },
  { key: 'safety_risk',         label: 'Safety Risk',         max: 10, icon: ShieldAlert,   color: '#EF4444' },
  { key: 'operational_impact',  label: 'Operational Impact',  max: 10, icon: Activity,      color: '#10B981' },
];

const DEFAULT_WEIGHTS = {
  criticality: 0.30,
  severity: 0.25,
  urgency: 0.18,
  overdue_penalty: 0.12,
  safety_risk: 0.08,
  operational_impact: 0.07,
};

const AI_EXPLANATIONS: Record<string, string[]> = {
  CRITICAL: [
    'Asset in Critical condition — immediate intervention required',
    'High failure probability (>85%) based on inspection data',
    'Maintenance overdue — deadline already passed',
    'Task is overdue — elapsed time reduces scheduling options',
    'Safety-critical item — impacts train & personnel safety',
    'AI recommends IMMEDIATE scheduling as top priority',
  ],
  HIGH: [
    'Asset showing significant degradation — intervention needed soon',
    'Moderate failure probability (60–85%) based on USFD/OHE data',
    'Approaching maintenance deadline',
    'Safety impact on rolling stock and track geometry',
    'AI recommends scheduling within the current week',
  ],
  MEDIUM: [
    'Asset in marginal condition — planned maintenance recommended',
    'Low failure probability (<60%) — preventive action advised',
    'Maintenance window available in next 2–3 weeks',
    'Operational impact is moderate — can be bundled with other tasks',
  ],
  LOW: [
    'Asset in acceptable condition — routine maintenance',
    'Low urgency — no immediate safety risk identified',
    'Can be deferred to next available block window',
  ],
};

export const AiPriorityScoresView: React.FC<AiPriorityScoresViewProps> = ({
  tasks,
  onRefresh,
  onSelectTask,
  onGoToOptimize
}) => {
  const sortedTasks = [...tasks].sort((a, b) => b.ai_score - a.ai_score);
  const [selectedTask, setSelectedTask] = useState<MaintenanceTask | null>(sortedTasks[0] || null);
  const [featureImportances, setFeatureImportances] = useState<any[]>([]);
  const [weights, setWeights] = useState({ ...DEFAULT_WEIGHTS });
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalcDone, setRecalcDone] = useState(false);
  const [showWeights, setShowWeights] = useState(false);

  useEffect(() => {
    if (sortedTasks.length > 0 && !selectedTask) setSelectedTask(sortedTasks[0]);
  }, [tasks]);

  useEffect(() => {
    api.getFeatureImportances().then(setFeatureImportances).catch(() => {});
  }, []);

  const handleRecalculate = async () => {
    setIsRecalculating(true);
    try {
      await api.batchRecalculateScores(weights);
      onRefresh();
      setRecalcDone(true);
      setTimeout(() => setRecalcDone(false), 4000);
    } catch {/* offline fallback */}
    finally { setIsRecalculating(false); }
  };

  const breakdown = selectedTask?.score_breakdown || {
    criticality: 28, severity: 23, urgency: 18,
    overdue_penalty: 13, safety_risk: 8, operational_impact: 6,
    explanation: 'High priority defect requiring immediate attention.',
  };

  const radarData = FACTORS.map(f => ({
    subject: f.label,
    value: (breakdown as any)[f.key] ?? 0,
    fullMark: f.max,
  }));

  const totalWeightPct = Math.round(Object.values(weights).reduce((s, v) => s + v, 0) * 100);
  const sc = scoreColor(selectedTask?.ai_score ?? 0);
  const explanations = AI_EXPLANATIONS[selectedTask?.priority ?? 'MEDIUM'];

  return (
    <div className="flex gap-4 h-[calc(100vh-130px)] min-h-[600px]">

      {/* ── LEFT PANEL: Ranked Task List ── */}
      <div className="w-72 shrink-0 flex flex-col bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Panel header */}
        <div className="px-4 py-3 border-b border-slate-100">
          <p className="text-xs font-bold text-slate-900">All Tasks — AI Ranked</p>
          <p className="text-[10px] text-slate-400 mt-0.5">{sortedTasks.length} tasks · Click to inspect</p>
        </div>

        {/* Ranked list */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {sortedTasks.map((t, i) => {
            const isActive = selectedTask?.id === t.id;
            const sc2 = scoreColor(t.ai_score);
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTask(t)}
                className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-all hover:bg-slate-50 group ${
                  isActive ? 'bg-slate-50 border-l-2 border-l-blue-600' : ''
                }`}
              >
                {/* Rank */}
                <span className={`text-[10px] font-bold w-5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}>
                  {i + 1}
                </span>

                {/* Task info */}
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold truncate ${isActive ? 'text-blue-700' : 'text-slate-800 group-hover:text-blue-600'} transition-colors`}>
                    {t.title.split('–')[0].trim()}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${DEPT_COLORS[t.department]}`}>
                      {t.department}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      t.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                      t.priority === 'HIGH'     ? 'bg-amber-100 text-amber-700' :
                                                   'bg-slate-100 text-slate-600'
                    }`}>
                      {t.priority}
                    </span>
                  </div>
                </div>

                {/* Score pill */}
                <span className={`w-9 h-8 rounded-lg ${sc2.bg} text-white text-xs font-black flex items-center justify-center shrink-0 shadow-xs`}>
                  {t.ai_score}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── RIGHT PANEL: Score Detail ── */}
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto min-w-0">
        {!selectedTask ? (
          <div className="flex-1 flex items-center justify-center bg-white rounded-xl border border-slate-200">
            <div className="text-center text-slate-400">
              <Brain className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-semibold">Select a task from the list</p>
            </div>
          </div>
        ) : (
          <>
            {/* ── Task Header Card ── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-slate-900 leading-tight">{selectedTask.title}</h3>
                  <p className="text-[11px] text-slate-500 mt-1 font-mono">
                    {selectedTask.department} · {selectedTask.section_name} · {selectedTask.section_id.replace('-', ' → ')}
                  </p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {selectedTask.is_overdue && (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                        <AlertTriangle className="w-3 h-3" /> {selectedTask.overdue_days}d Overdue
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500 font-mono">Due: {selectedTask.due_date}</span>
                    <span className="text-[10px] text-slate-500">· {selectedTask.required_block_type} Block · {selectedTask.estimated_duration_hrs}h</span>
                  </div>
                </div>

                {/* Big Score */}
                <div className="flex flex-col items-center shrink-0">
                  <div className={`w-16 h-16 rounded-xl ${sc.bg} text-white font-bold text-2xl flex items-center justify-center shadow-sm`}>
                    {selectedTask.ai_score}
                  </div>
                  <p className={`text-[10px] font-bold mt-1 uppercase tracking-wider ${sc.text}`}>Urgency Score</p>
                </div>
              </div>

              {/* Action row */}
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                <button
                  onClick={onGoToOptimize}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Send to Block Planning
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onSelectTask(selectedTask)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  View Details
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ── Score Breakdown + Radar ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Factor progress bars */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Urgency Breakdown</p>
                <div className="space-y-2.5">
                  {FACTORS.map(f => {
                    const val = (breakdown as any)[f.key] ?? 0;
                    const pct = Math.round((val / f.max) * 100);
                    return (
                      <div key={f.key}>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-slate-700">{f.label}</span>
                          <span className="font-mono font-bold text-slate-900">{val} <span className="text-slate-400 font-normal">/ {f.max}</span></span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: f.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">Total Urgency Score</span>
                  <span className={`text-sm font-bold ${sc.text}`}>{selectedTask.ai_score} / 110</span>
                </div>
              </div>

              {/* Radar Chart */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">Urgency Profile</p>
                <p className="text-[10px] text-slate-400 mb-2">Multi-factor safety &amp; operational risk polygon</p>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                      <PolarGrid stroke="#E2E8F0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 9, fontWeight: 600 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 30]} tick={false} axisLine={false} />
                      <Radar
                        name="Score"
                        dataKey="value"
                        stroke={sc.bar}
                        fill={sc.bar}
                        fillOpacity={0.25}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* AI Explanation */}
                <div className={`mt-3 p-3 rounded-lg border text-[11px] space-y-1 ${sc.light}`}>
                  <p className="font-bold mb-1.5 flex items-center gap-1">
                    <Brain className="w-3.5 h-3.5 shrink-0" /> Why this is urgent:
                  </p>
                  {explanations.map((line, i) => (
                    <p key={i} className="flex items-start gap-1.5">
                      <span className="mt-0.5 shrink-0">→</span>
                      <span>{line}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Global Feature Importance + Weight Tuner ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Feature Importances */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">Global Feature Importance</p>
                    <p className="text-[10px] text-slate-400">Random Forest · 1,200 historical runs</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-mono">R² = 0.942</span>
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={featureImportances} layout="vertical" margin={{ top: 0, right: 20, left: 100, bottom: 0 }}>
                      <XAxis type="number" unit="%" domain={[0, 35]} tick={{ fontSize: 9, fill: '#94A3B8' }} />
                      <YAxis dataKey="feature" type="category" tick={{ fontSize: 9, fill: '#475569', fontWeight: 600 }} width={95} />
                      <Tooltip
                        formatter={(v: any) => [`${v}%`, 'Importance']}
                        contentStyle={{ backgroundColor: '#0F172A', color: '#fff', borderRadius: 6, fontSize: 10, border: 'none' }}
                      />
                      <Bar dataKey="importance_percentage" radius={[0, 3, 3, 0]}>
                        {featureImportances.map((_, i) => (
                          <Cell key={i} fill={['#DC2626','#F59E0B','#3B82F6','#8B5CF6','#EF4444','#10B981'][i % 6]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex items-start gap-1.5 p-2 bg-slate-50 rounded-lg border border-slate-100 text-[10px] text-slate-500">
                  <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                  Track Criticality + Defect Severity &gt;53% of model weight per P-Way safety regulations.
                </div>
              </div>

              {/* Weight Tuner */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">What-If Weight Tuner</p>
                    <p className="text-[10px] text-slate-400">Adjust scoring weights · total = {totalWeightPct}%</p>
                  </div>
                  <button
                    onClick={() => setWeights({ ...DEFAULT_WEIGHTS })}
                    className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-purple-600 transition-colors font-semibold"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                {totalWeightPct !== 100 && (
                  <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1 mb-2 font-semibold">
                    ⚠ Weights total {totalWeightPct}% — should sum to 100%
                  </p>
                )}

                <div className="space-y-3 flex-1">
                  {[
                    { key: 'criticality',        label: 'Criticality', color: '#DC2626' },
                    { key: 'severity',           label: 'Severity', color: '#F59E0B' },
                    { key: 'urgency',            label: 'Urgency', color: '#3B82F6' },
                    { key: 'overdue_penalty',    label: 'Overdue Penalty', color: '#8B5CF6' },
                    { key: 'safety_risk',        label: 'Safety Risk', color: '#EF4444' },
                    { key: 'operational_impact', label: 'Operational Impact', color: '#10B981' },
                  ].map(item => {
                    const k = item.key as keyof typeof weights;
                    const pct = Math.round(weights[k] * 100);
                    return (
                      <div key={item.key} className="space-y-0.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="font-semibold text-slate-700">{item.label}</span>
                          </div>
                          <span className="font-mono font-bold text-slate-900">{pct}%</span>
                        </div>
                        <input
                          type="range" min="0.01" max="0.60" step="0.01"
                          value={weights[k]}
                          onChange={e => setWeights(p => ({ ...p, [k]: parseFloat(e.target.value) }))}
                          className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
                          style={{ accentColor: item.color }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-2">
                  {recalcDone && (
                    <div className="flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-[10px] text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      All task scores re-ranked with custom weights!
                    </div>
                  )}
                  <button
                    onClick={handleRecalculate}
                    disabled={isRecalculating}
                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {isRecalculating ? 'Recalculating…' : 'Batch Recalculate & Re-Rank All Tasks'}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
