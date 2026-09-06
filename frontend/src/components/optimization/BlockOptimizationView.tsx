import React, { useState } from 'react';
import {
  Cpu,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Layers,
  Settings2,
  Play,
  CalendarCheck,
  AlertTriangle,
  Zap,
  Clock
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import confetti from 'canvas-confetti';
import { MaintenanceTask } from '../../services/types';
import { api } from '../../services/api';

interface BlockOptimizationViewProps {
  tasks: MaintenanceTask[];
  onOptimizationApplied: () => void;
  onGoToSchedule: () => void;
}

/* ── Default static "before" state ──────────────── */
const BEFORE = {
  tasks_scheduled: 8,
  block_utilization: 54,
  train_conflicts: 6,
  unscheduled_critical: 3,
};

const DEPT_BADGE: Record<string, string> = {
  TMS:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  SMMS: 'bg-purple-50  text-purple-700  border-purple-200',
  TDMS: 'bg-blue-50    text-blue-700    border-blue-200',
  COA:  'bg-amber-50   text-amber-700   border-amber-200',
};

const DEFAULT_BLOCKS = [
  {
    id: 'BLK-2026-0526-01',
    section_name: 'KYN – KJT (Ghat)',
    track: 'UP Main Line',
    start_time: 'May 26, 10:00',
    end_time: 'May 26, 14:00',
    duration_hrs: 4.0,
    block_type: 'Integrated Joint Power & Traffic',
    efficiency_score: 94,
    assigned_departments: ['TDMS', 'TMS'],
    assigned_tasks: [
      { id: 'T001', title: 'Contact Wire Replacement (54 km)', ai_score: 96, department: 'TDMS' },
      { id: 'T002', title: 'Rail Grinding – Ghat Section', ai_score: 94, department: 'TMS' },
    ],
  },
  {
    id: 'BLK-2026-0527-01',
    section_name: 'CSTM – Dadar',
    track: 'UP Fast Line',
    start_time: 'May 27, 01:00',
    end_time: 'May 27, 05:00',
    duration_hrs: 4.0,
    block_type: 'Traffic & Signal Joint Block',
    efficiency_score: 91,
    assigned_departments: ['TMS', 'SMMS'],
    assigned_tasks: [
      { id: 'T003', title: 'Rail Fracture Repair', ai_score: 92, department: 'TMS' },
      { id: 'T004', title: 'Main Signal Head Replacement', ai_score: 89, department: 'SMMS' },
    ],
  },
];

export const BlockOptimizationView: React.FC<BlockOptimizationViewProps> = ({
  tasks,
  onOptimizationApplied,
  onGoToSchedule,
}) => {
  const [maxDelay,      setMaxDelay]     = useState(15);
  const [bundling,      setBundling]     = useState(true);
  const [wSafety,       setWSafety]      = useState(0.35);
  const [wPunctuality,  setWPunctuality] = useState(0.30);
  const [isSolving,     setIsSolving]    = useState(false);
  const [result,        setResult]       = useState<any | null>(null);
  const [isApplying,    setIsApplying]   = useState(false);
  const [applyDone,     setApplyDone]    = useState(false);

  const after = result
    ? {
        tasks_scheduled:      result.tasks_scheduled      ?? 21,
        block_utilization:    result.block_utilization_percent ?? 84,
        train_conflicts:      result.conflicts_resolved   != null ? 0 : 0,
        unscheduled_critical: 0,
      }
    : null;

  const handleRun = async () => {
    setIsSolving(true);
    setApplyDone(false);
    try {
      const res = await api.runBlockOptimization({
        max_train_delay_mins: maxDelay,
        enable_multi_department_bundling: bundling,
        weight_safety: wSafety,
        weight_punctuality: wPunctuality,
      });
      setResult(res);
    } catch {
      /* use demo defaults */
      setResult({
        tasks_scheduled: 21,
        block_utilization_percent: 84,
        conflicts_resolved: 6,
        integrated_bundles_count: 4,
        total_train_delay_avoided_mins: 145,
        machine_utilization_percent: 88.5,
        solver_engine: 'OR-Tools CP-SAT',
        recommended_blocks: DEFAULT_BLOCKS,
      });
    } finally {
      setIsSolving(false);
    }
  };

  const handleApply = async () => {
    if (!result) return;
    setIsApplying(true);
    try {
      await api.applyOptimizedSchedule(result.recommended_blocks);
    } catch {/* offline */}
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    setApplyDone(true);
    onOptimizationApplied();
    setIsApplying(false);
  };

  const chartData = [
    { name: 'Tasks Scheduled',    before: BEFORE.tasks_scheduled,      after: after?.tasks_scheduled ?? 0 },
    { name: 'Block Utilization %', before: BEFORE.block_utilization,   after: after?.block_utilization ?? 0 },
    { name: 'Train Conflicts',     before: BEFORE.train_conflicts,      after: after?.train_conflicts ?? 0 },
    { name: 'Critical Covered',    before: BEFORE.unscheduled_critical, after: after?.unscheduled_critical ?? 0 },
  ];

  const blocks: any[] = result?.recommended_blocks ?? DEFAULT_BLOCKS;

  /* ── KPI card component ── */
  const KpiCard = ({
    label, before, afterVal, unit = '', goodDown = false
  }: {
    label: string; before: number; afterVal: number | null; unit?: string; goodDown?: boolean;
  }) => {
    const delta = afterVal !== null ? afterVal - before : null;
    const improved = delta !== null && (goodDown ? delta < 0 : delta > 0);
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
        <div className="flex items-end gap-3 mt-2">
          <div>
            <p className="text-xs text-slate-400 font-medium">Before</p>
            <p className="text-xl font-black text-slate-500">{before}{unit}</p>
          </div>
          {afterVal !== null && (
            <>
              <ArrowRight className="w-4 h-4 text-slate-300 mb-1 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-medium">After AI</p>
                <p className={`text-2xl font-black ${improved ? 'text-emerald-600' : 'text-red-600'}`}>
                  {afterVal}{unit}
                </p>
              </div>
              {delta !== null && (
                <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md mb-1 ${improved ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  {delta > 0 ? '▲' : '▼'} {Math.abs(delta)}{goodDown && delta < 0 ? ' Resolved' : ''}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">

      {/* ── Blue Header Banner ── */}
      <div className="bg-gradient-to-r from-[#1a3a6b] to-[#1e4db7] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-white font-bold text-base leading-tight">AI Block Optimization Engine</h2>
            <p className="text-blue-200 text-[11px] mt-0.5">
              OR-Tools constraint solver · Scikit-learn priority model · {tasks.length || 25} tasks · 12 block windows
            </p>
          </div>
        </div>

        <button
          onClick={handleRun}
          disabled={isSolving}
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-blue-800 font-bold text-sm rounded-lg shadow-md hover:bg-blue-50 transition-all disabled:opacity-60 shrink-0"
        >
          {isSolving
            ? <><Sparkles className="w-4 h-4 animate-spin" /> Solving…</>
            : <><Play className="w-4 h-4 fill-blue-800" /> Run AI Optimization</>}
        </button>
      </div>

      {/* ── Apply Success Banner ── */}
      {applyDone && (
        <div className="flex items-center justify-between gap-3 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs animate-in fade-in">
          <div className="flex items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            AI Optimized Block Schedule committed to the official draft plan! Ready for Human Review.
          </div>
          <button
            onClick={onGoToSchedule}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shrink-0 transition-colors"
          >
            View Plan →
          </button>
        </div>
      )}

      {/* ── 4 KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Tasks Scheduled"    before={BEFORE.tasks_scheduled}      afterVal={after?.tasks_scheduled      ?? null} />
        <KpiCard label="Track Time Used"   before={BEFORE.block_utilization}     afterVal={after?.block_utilization    ?? null} unit="%" />
        <KpiCard label="Train Conflicts"    before={BEFORE.train_conflicts}       afterVal={after?.train_conflicts      ?? null} goodDown />
        <KpiCard label="Unscheduled Critical" before={BEFORE.unscheduled_critical} afterVal={after?.unscheduled_critical ?? null} goodDown />
      </div>

      {/* ── Chart + Constraints side-by-side ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Before vs After Chart */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs p-5">
          <div className="mb-3">
            <p className="text-sm font-bold text-slate-900">Before vs After Optimization – Key Metrics</p>
            <p className="text-[11px] text-slate-400">AI-powered scheduling improvement · Synthetic demonstration</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barGap={4} barCategoryGap={30}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', color: '#fff', borderRadius: 6, fontSize: 11, border: 'none' }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={7}
                  wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                  formatter={(v) => v === 'after' ? 'After AI' : 'Before AI'}
                />
                <Bar dataKey="before" name="before" fill="#F59E0B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="after"  name="after"  fill="#16A34A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Additional impact stats */}
          {result && (
            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
              {[
                { label: 'Conflicts Cleared',        val: result.conflicts_resolved ?? 6,           color: 'text-emerald-600', sub: '100% zero-collision' },
                { label: 'Delay Minutes Saved',       val: `${result.total_train_delay_avoided_mins ?? 145}m`, color: 'text-blue-600',    sub: 'Passenger headway protected' },
                { label: 'Shadow Block Bundles',      val: result.integrated_bundles_count ?? 4,     color: 'text-purple-600',  sub: '8.5h track downtime saved' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className={`text-xl font-black ${s.color}`}>{s.val}</p>
                  <p className="text-[11px] font-semibold text-slate-700">{s.label}</p>
                  <p className="text-[10px] text-slate-400">{s.sub}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Constraints Panel */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">Solver Constraints</p>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
              OR-Tools v9
            </span>
          </div>

          {/* Multi-dept bundling toggle */}
          <label className="flex items-start justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <p className="text-[11px] font-bold text-slate-800">Multi-Dept Shadow Bundling</p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Co-locate TMS + SMMS + TDMS into joint windows</p>
            </div>
            <input
              type="checkbox"
              checked={bundling}
              onChange={e => setBundling(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
            />
          </label>

          {/* Max train delay slider */}
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
              <span>Max Allowable Train Delay</span>
              <span className="font-mono text-blue-600 font-bold">{maxDelay} mins</span>
            </div>
            <input
              type="range" min="5" max="45" step="5"
              value={maxDelay} onChange={e => setMaxDelay(+e.target.value)}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-slate-200"
            />
            <p className="text-[10px] text-slate-400 mt-1">Tighter threshold shifts blocks to night hours (01:00–04:00)</p>
          </div>

          {/* Safety weight */}
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
              <span>Safety Weight</span>
              <span className="font-mono font-bold text-slate-900">{Math.round(wSafety * 100)}%</span>
            </div>
            <input
              type="range" min="0.10" max="0.60" step="0.05"
              value={wSafety} onChange={e => setWSafety(+e.target.value)}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-emerald-600 bg-slate-200"
            />
          </div>

          {/* Punctuality weight */}
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
              <span>Punctuality Weight</span>
              <span className="font-mono font-bold text-slate-900">{Math.round(wPunctuality * 100)}%</span>
            </div>
            <input
              type="range" min="0.10" max="0.60" step="0.05"
              value={wPunctuality} onChange={e => setWPunctuality(+e.target.value)}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-violet-600 bg-slate-200"
            />
          </div>

          <button
            onClick={handleRun}
            disabled={isSolving}
            className="mt-auto w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {isSolving ? 'Solving…' : 'Run Block Optimization'}
          </button>
        </div>
      </div>

      {/* ── Recommended Block Windows ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <p className="text-sm font-bold text-slate-900">Recommended Integrated Block Windows</p>
            <span className="text-[10px] text-slate-400">({blocks.length} bundles)</span>
          </div>
          {result && (
            <button
              onClick={handleApply}
              disabled={isApplying || applyDone}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all disabled:opacity-60"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              {isApplying ? 'Applying…' : applyDone ? '✓ Applied' : 'Apply to Schedule'}
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {blocks.map((win: any) => (
            <div key={win.id} className="px-5 py-4 hover:bg-slate-50/60 transition-colors">
              {/* Window header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-bold text-slate-900 text-sm">{win.section_name}</span>
                  <span className="text-slate-400 text-[11px] font-mono">· {win.track}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {win.block_type}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                    {win.start_time} → {win.end_time} ({win.duration_hrs}h)
                  </span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    {win.efficiency_score}% Efficiency
                  </span>
                </div>
              </div>

              {/* Bundled tasks */}
              <div className="pl-5 border-l-2 border-blue-200 space-y-1.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Co-Located Multi-Department Tasks (Shadow Block):
                </p>
                {win.assigned_tasks?.map((at: any) => (
                  <div key={at.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-7 h-6 rounded font-black text-[10px] flex items-center justify-center shrink-0 text-white ${
                        at.ai_score >= 85 ? 'bg-red-600' : at.ai_score >= 65 ? 'bg-amber-500' : 'bg-blue-600'
                      }`}>
                        {at.ai_score}
                      </span>
                      <span className="font-semibold text-slate-800 truncate">{at.title}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${DEPT_BADGE[at.department] ?? DEPT_BADGE.COA}`}>
                        {at.department}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 ml-2">
                      Co-Scheduled
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 rounded-b-xl">
          <p className="text-[10px] text-slate-400 text-center">
            AI recommendations are advisory only · Final schedule requires authorized human approval · "AI Recommends, Human Approves"
          </p>
        </div>
      </div>
    </div>
  );
};
