import React, { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  TrendingUp,
  Brain,
  AlertCircle,
  PlusCircle,
  Sliders,
  Sparkles,
  BarChart3,
  ThumbsUp
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { ExecutionLog } from '../../services/types';
import { api } from '../../services/api';

interface ExecutionFeedbackViewProps {
  onRefresh: () => void;
}

export const ExecutionFeedbackView: React.FC<ExecutionFeedbackViewProps> = ({
  onRefresh
}) => {
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [showLogModal, setShowLogModal] = useState<boolean>(false);

  // Form State
  const [blockId, setBlockId] = useState<string>('BLK-2026-0526-01');
  const [taskId, setTaskId] = useState<string>('TASK-TDMS-001');
  const [taskTitle, setTaskTitle] = useState<string>('Contact Wire Replacement – Kalyan-Karjat');
  const [sectionName, setSectionName] = useState<string>('KYN–KJT (Ghat)');
  const [department, setDepartment] = useState<string>('TDMS');
  const [plannedDuration, setPlannedDuration] = useState<number>(4.0);
  const [actualDuration, setActualDuration] = useState<number>(3.8);
  const [workCompleted, setWorkCompleted] = useState<number>(100);
  const [speedCleared, setSpeedCleared] = useState<boolean>(true);
  const [breakdownMins, setBreakdownMins] = useState<number>(0);
  const [rating, setRating] = useState<number>(5);
  const [remarks, setRemarks] = useState<string>('Tower wagon worked efficiently with 2 teams on both ends.');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [logsData, analyticsData] = await Promise.all([
        api.getExecutionLogs(),
        api.getFeedbackAnalytics(),
      ]);
      setLogs(logsData);
      setAnalytics(analyticsData);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.createExecutionLog({
        block_id: blockId,
        task_id: taskId,
        task_title: taskTitle,
        section_name: sectionName,
        department,
        planned_duration_hrs: Number(plannedDuration),
        actual_duration_hrs: Number(actualDuration),
        work_completed_percentage: Number(workCompleted),
        speed_restriction_cleared: speedCleared,
        machine_breakdown_mins: Number(breakdownMins),
        efficiency_rating: Number(rating),
        remarks,
      });

      setToastMessage('Post-block execution logged! ML Duration Estimation weights updated in feedback loop.');
      setShowLogModal(false);
      loadData();
      onRefresh();
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const accuracyData = [
    { week: 'W1', planned_avg: 3.8, actual_avg: 4.2, accuracy: 82 },
    { week: 'W2', planned_avg: 3.6, actual_avg: 3.9, accuracy: 85 },
    { week: 'W3', planned_avg: 3.5, actual_avg: 3.6, accuracy: 88 },
    { week: 'W4 (Current)', planned_avg: 3.4, actual_avg: 3.45, accuracy: 92 },
  ];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Operational Reports &amp; On-Time Performance Analytics
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Post-block execution variance, corridor speed restoration, and site logs
          </p>
        </div>

        <button
          onClick={() => setShowLogModal(true)}
          className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Log Block Completion</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-in fade-in">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-600">On-Time Performance</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {analytics?.execution_efficiency_avg_percent || 84.2}%
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">↑ +4.2% vs last month</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-600">Avg Duration Deviation</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {analytics?.avg_duration_deviation_mins || 6.4} mins
          </p>
          <p className="text-[11px] text-blue-600 font-semibold mt-0.5">High Prediction Precision</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-600">AI Estimation Accuracy</p>
          <p className="text-2xl font-bold text-purple-700 mt-1">
            {analytics?.ml_duration_model_accuracy_percent || 89.8}%
          </p>
          <p className="text-[11px] text-purple-600 font-semibold mt-0.5">Continuous Learning</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs font-semibold text-slate-600">Speed Restrictions Cleared</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {analytics?.speed_restrictions_eliminated_count || 28}
          </p>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">Full Line Speed Restored</p>
        </div>
      </div>

      {/* 2 Columns: ML Learning Curve & Historical Logs Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: ML Learning & Duration Accuracy Trend */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  ML Duration Estimation Learning Curve
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-mono">
                Error Rate ↓ 8%
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Variance between AI planned block duration vs actual site completion time over the last 4 weeks:
            </p>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={accuracyData}
                  margin={{ top: 10, right: 20, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="week" tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} />
                  <YAxis domain={[2.5, 4.5]} tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                  />
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }} />
                  <Line type="monotone" dataKey="planned_avg" name="Planned (Hrs)" stroke="#2563EB" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="actual_avg" name="Actual (Hrs)" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100 text-[11px] text-purple-900 flex items-center gap-2 mt-2">
            <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
            <span>AI weights automatically adjust for site gang productivity variances across Mumbai Division sections.</span>
          </div>
        </div>

        {/* Right: Departmental Efficiency Bar */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-teal-600" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  Departmental Block Adherence Rating
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Average adherence to planned block windows across Track (TMS), Signal (SMMS), and Traction (TDMS):
            </p>

            <div className="space-y-4 pt-2 text-xs">
              {(analytics?.department_efficiency || [
                { dept: 'TMS (Track / P-Way)', efficiency: 82.5, blocks_completed: 14 },
                { dept: 'SMMS (Signal & Telecom)', efficiency: 88.0, blocks_completed: 11 },
                { dept: 'TDMS (Traction / OHE)', efficiency: 86.2, blocks_completed: 16 }
              ]).map((dept: any) => (
                <div key={dept.dept} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{dept.dept}</span>
                    <span className="font-mono text-teal-700">{dept.efficiency}% On-Time</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full"
                      style={{ width: `${dept.efficiency}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">Completed {dept.blocks_completed} Blocks This Month</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Historical Execution Logs Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            Recent Executed Block Logs
          </h3>
          <span className="text-xs text-slate-500 font-mono">{logs.length} Logged Runs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3">Log ID</th>
                <th className="py-2.5 px-3">Block &amp; Task</th>
                <th className="py-2.5 px-3">Section</th>
                <th className="py-2.5 px-3">Planned</th>
                <th className="py-2.5 px-3">Actual</th>
                <th className="py-2.5 px-3">Variance</th>
                <th className="py-2.5 px-3">Work %</th>
                <th className="py-2.5 px-3">TSR Cleared</th>
                <th className="py-2.5 px-3 text-right">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{log.id}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-bold text-slate-900 truncate max-w-xs">{log.task_title}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{log.block_id}</p>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-700">{log.section_name}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{log.planned_duration_hrs}h</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{log.actual_duration_hrs}h</td>
                  <td className="py-2.5 px-3 font-mono font-bold">
                    <span className={log.variance_mins <= 0 ? 'text-emerald-600' : 'text-amber-600'}>
                      {log.variance_mins <= 0 ? `${log.variance_mins}m Early` : `+${log.variance_mins}m Late`}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-700">{log.work_completed_percentage}%</td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      log.speed_restriction_cleared ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {log.speed_restriction_cleared ? 'Yes (Full Speed)' : 'TSR Caution'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-amber-500">
                    {'★'.repeat(log.efficiency_rating)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Execution Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900">
                Log Actual Block Execution (Post-Block Feedback)
              </h3>
              <button
                onClick={() => setShowLogModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Block ID</label>
                  <input
                    type="text"
                    value={blockId}
                    onChange={(e) => setBlockId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Section</label>
                  <input
                    type="text"
                    value={sectionName}
                    onChange={(e) => setSectionName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Task Title</label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Planned (Hrs)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={plannedDuration}
                    onChange={(e) => setPlannedDuration(parseFloat(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Actual (Hrs)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={actualDuration}
                    onChange={(e) => setActualDuration(parseFloat(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Work Done %</label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={workCompleted}
                    onChange={(e) => setWorkCompleted(parseInt(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Speed Restriction Cleared?</label>
                  <select
                    value={speedCleared ? 'YES' : 'NO'}
                    onChange={(e) => setSpeedCleared(e.target.value === 'YES')}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  >
                    <option value="YES">Yes - Full Line Speed Restored</option>
                    <option value="NO">No - Caution Imposed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Machine Breakdown (Mins)</label>
                  <input
                    type="number"
                    value={breakdownMins}
                    onChange={(e) => setBreakdownMins(parseInt(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Site Engineer Feedback Remarks</label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 text-slate-600 rounded-xl hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md transition-all"
                >
                  {isSubmitting ? 'Logging & Updating ML...' : 'Save & Retrain ML Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
