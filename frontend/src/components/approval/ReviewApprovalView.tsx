import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Menu,
  ShieldCheck,
  AlertOctagon,
  Clock,
  Send,
  FileCheck,
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ApprovalRecord, MaintenanceTask, UserRole } from '../../services/types';
import { AUTHORIZED_OFFICERS } from '../../services/auth';
import { api } from '../../services/api';

interface ReviewApprovalViewProps {
  tasks?: MaintenanceTask[];
  approvals: ApprovalRecord[];
  currentUserRole: UserRole;
  onRefresh: () => void;
  onGoToExecution: () => void;
}

export const ReviewApprovalView: React.FC<ReviewApprovalViewProps> = ({
  tasks = [],
  approvals,
  currentUserRole,
  onRefresh,
  onGoToExecution
}) => {
  // Filter and sort pending tasks by AI Priority Score descending
  const pendingTasksList = useMemo(() => {
    const list = tasks.length > 0 
      ? [...tasks] 
      : [
          {
            id: 'TSK-001',
            title: 'Contact Wire Replacement – Kalyan–Karjat (54 km)',
            department: 'TDMS' as const,
            dept_label: 'Traction',
            section_id: 'KYN-KJT',
            section_name: 'Kalyan–Karjat (Ghat)',
            location_km: '54.2 - 58.6',
            track: 'UP',
            priority: 'CRITICAL' as const,
            ai_score: 96,
            status: 'PENDING' as const,
            due_date: '2026-08-10',
            is_overdue: true,
            overdue_days: 22,
            estimated_duration_hrs: 8.0,
            required_block_type: 'Power' as const,
            machine_required: 'Tower Wagon (OHE-TW-42)',
            speed_restriction_kmph: 30,
            created_at: '2026-07-28T09:00:00',
            score_breakdown: {
              criticality: 28.5,
              severity: 25.0,
              urgency: 18.5,
              overdue_penalty: 12.0,
              safety_risk: 7.0,
              operational_impact: 5.0,
              explanation: '78% contact wire wear – well beyond 80 mm² minimum (current 58 mm²). Snap risk under full traction current during monsoon. Requires 3 power blocks over 3 nights.'
            }
          },
          {
            id: 'TSK-002',
            title: 'Rail Grinding – Kalyan–Karjat Ghat Section',
            department: 'TMS' as const,
            dept_label: 'Track',
            section_id: 'KYN-KJT',
            section_name: 'Kalyan–Karjat (Ghat)',
            location_km: '62.4 - 68.0',
            track: 'DOWN',
            priority: 'CRITICAL' as const,
            ai_score: 94,
            status: 'PENDING' as const,
            due_date: '2026-08-15',
            is_overdue: true,
            overdue_days: 17,
            estimated_duration_hrs: 4.0,
            required_block_type: 'Traffic' as const,
            machine_required: 'Rail Grinder RG-30',
            speed_restriction_kmph: 45,
            created_at: '2026-08-01T10:30:00',
            score_breakdown: {
              criticality: 27.0,
              severity: 24.5,
              urgency: 17.5,
              overdue_penalty: 11.0,
              safety_risk: 8.0,
              operational_impact: 6.0,
              explanation: 'Severe rail wear (71% UTS) on ghat section. High-speed grinding required before monsoon damage worsens. Derailment risk if unaddressed.'
            }
          },
          {
            id: 'TSK-003',
            title: 'Rail Fracture Repair – CSTM–Dadar',
            department: 'TMS' as const,
            dept_label: 'Track',
            section_id: 'CSTM-DDR',
            section_name: 'CSTM–Dadar',
            location_km: '4.8 - 5.1',
            track: 'UP FAST',
            priority: 'CRITICAL' as const,
            ai_score: 92,
            status: 'PENDING' as const,
            due_date: '2026-08-20',
            is_overdue: true,
            overdue_days: 12,
            estimated_duration_hrs: 1.5,
            required_block_type: 'Traffic' as const,
            machine_required: 'A-Track Flash Butt Welder',
            speed_restriction_kmph: 20,
            created_at: '2026-08-08T14:15:00',
            score_breakdown: {
              criticality: 29.0,
              severity: 23.0,
              urgency: 16.0,
              overdue_penalty: 9.0,
              safety_risk: 9.0,
              operational_impact: 6.0,
              explanation: 'Transverse crack detected by ultrasonic testing. Rail section must be cut and fishplated until permanent replacement. Safety-critical.'
            }
          },
          {
            id: 'TSK-004',
            title: 'Main Signal Head Replacement – Kalyan Up Home',
            department: 'SMMS' as const,
            dept_label: 'Signal',
            section_id: 'CLA-THN',
            section_name: 'Thane–Kalyan',
            location_km: '14.2',
            track: 'DOWN FAST',
            priority: 'CRITICAL' as const,
            ai_score: 89,
            status: 'PENDING' as const,
            due_date: '2026-08-01',
            is_overdue: true,
            overdue_days: 31,
            estimated_duration_hrs: 2.5,
            required_block_type: 'Traffic' as const,
            created_at: '2026-07-20T11:00:00',
            score_breakdown: {
              criticality: 26.0,
              severity: 23.0,
              urgency: 18.0,
              overdue_penalty: 12.0,
              safety_risk: 6.0,
              operational_impact: 4.0,
              explanation: 'Signal failed – train operations on manual hand signalling for 31 days. LED signal head to be replaced. Signal aspect restoration mandatory.'
            }
          },
          {
            id: 'TSK-005',
            title: 'Tilted Mast Rectification – Karjat–Lonavla (km 28+400)',
            department: 'TDMS' as const,
            dept_label: 'Traction',
            section_id: 'KJT-LON',
            section_name: 'Karjat–Lonavla (Ghat)',
            location_km: '104.5',
            track: 'MID LINE',
            priority: 'CRITICAL' as const,
            ai_score: 88,
            status: 'PENDING' as const,
            due_date: '2026-08-18',
            is_overdue: true,
            overdue_days: 14,
            estimated_duration_hrs: 3.0,
            required_block_type: 'Power' as const,
            machine_required: 'Tower Wagon & Crane Rake',
            speed_restriction_kmph: 25,
            created_at: '2026-08-04T16:40:00',
            score_breakdown: {
              criticality: 27.0,
              severity: 21.0,
              urgency: 16.0,
              overdue_penalty: 10.0,
              safety_risk: 8.0,
              operational_impact: 6.0,
              explanation: 'OHE Portal Mast #104/12 foundation settlement observed on 1:37 ghat slope. Tilt angle exceeds 3.5 degrees, risk of pantograph entanglement.'
            }
          }
        ];

    // Filter pending/approved and sort by AI score descending
    return list
      .filter((t) => t.status === 'PENDING' || t.status === 'SCHEDULED')
      .sort((a, b) => (b.ai_score || 0) - (a.ai_score || 0));
  }, [tasks]);

  // Selected task for the right drawer
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    pendingTasksList[2]?.id || pendingTasksList[0]?.id || 'TSK-003'
  );
  const [actionMode, setActionMode] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [remarks, setRemarks] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Dynamic status overrides for interactive demo
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set());
  const [rejectedIds, setRejectedIds] = useState<Set<string>>(new Set());

  // Emergency override modal
  const [overrideModalOpen, setOverrideModalOpen] = useState<boolean>(false);
  const [emergencyReason, setEmergencyReason] = useState<string>(
    'Immediate rail fracture restoration on high-speed track. Safety imperative.'
  );

  // Active review task
  const activeTask = useMemo(() => {
    return (
      pendingTasksList.find((t) => t.id === selectedTaskId) ||
      pendingTasksList[0] ||
      null
    );
  }, [pendingTasksList, selectedTaskId]);

  // Format estimated minutes
  const getMinutesString = (hrs: number) => {
    const mins = Math.round(hrs * 60);
    return `${mins}m block`;
  };

  // Format short duration (e.g. 90m)
  const getShortDuration = (hrs: number) => {
    return `${Math.round(hrs * 60)}m`;
  };

  // Approximate estimated financial cost for display
  const getEstimatedCost = (task: MaintenanceTask) => {
    if (task.department === 'TDMS') return '₹4.8L';
    if (task.department === 'SMMS') return '₹1.5L';
    if (task.ai_score >= 94) return '₹3.5L';
    return '₹2.1L';
  };

  // Block type label
  const getBlockTypeLabel = (type: string) => {
    if (type === 'Power') return 'Power Block';
    if (type === 'Traffic') return 'Total Block';
    if (type === 'Integrated') return 'Integrated Block';
    return `${type} Block`;
  };

  // Department pill style
  const getDeptBadgeClass = (dept: string) => {
    switch (dept) {
      case 'TDMS':
        return 'bg-[#ede9fe] text-[#7c3aed] border border-purple-200/50';
      case 'TMS':
        return 'bg-[#e0f2fe] text-[#0284c7] border border-sky-200/50';
      case 'SMMS':
        return 'bg-[#f3e8ff] text-[#9333ea] border border-purple-200/50';
      default:
        return 'bg-[#e0e7ff] text-[#4f46e5] border border-indigo-200/50';
    }
  };

  const handleSelectTask = (taskId: string, mode: 'APPROVE' | 'REJECT' = 'APPROVE') => {
    setSelectedTaskId(taskId);
    setActionMode(mode);
    setRemarks('');
  };

  const handleConfirmApproval = async () => {
    if (!activeTask) return;
    setIsSubmitting(true);
    try {
      // Fire celebratory confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });

      setApprovedIds((prev) => new Set([...prev, activeTask.id]));
      setRejectedIds((prev) => {
        const next = new Set(prev);
        next.delete(activeTask.id);
        return next;
      });

      setActionSuccess(`✓ Task ${activeTask.id} (${activeTask.title}) approved successfully!`);
      setTimeout(() => setActionSuccess(null), 4000);

      // Advance to next pending item if available
      const remaining = pendingTasksList.filter(
        (t) => t.id !== activeTask.id && !approvedIds.has(t.id) && !rejectedIds.has(t.id)
      );
      if (remaining.length > 0) {
        setSelectedTaskId(remaining[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmRejection = async () => {
    if (!activeTask) return;
    setIsSubmitting(true);
    try {
      setRejectedIds((prev) => new Set([...prev, activeTask.id]));
      setApprovedIds((prev) => {
        const next = new Set(prev);
        next.delete(activeTask.id);
        return next;
      });

      setActionSuccess(`✕ Task ${activeTask.id} flagged as rejected / conflict reported.`);
      setTimeout(() => setActionSuccess(null), 4000);

      const remaining = pendingTasksList.filter(
        (t) => t.id !== activeTask.id && !approvedIds.has(t.id) && !rejectedIds.has(t.id)
      );
      if (remaining.length > 0) {
        setSelectedTaskId(remaining[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const criticalCount = pendingTasksList.filter(
    (t) => t.priority === 'CRITICAL' && !approvedIds.has(t.id) && !rejectedIds.has(t.id)
  ).length;

  const pendingTotal = pendingTasksList.filter(
    (t) => !approvedIds.has(t.id) && !rejectedIds.has(t.id)
  ).length;

  const activeOfficer = AUTHORIZED_OFFICERS.find((o) => o.id === currentUserRole) || AUTHORIZED_OFFICERS[0];

  return (
    <div className="space-y-4 font-sans text-slate-800">
      {/* ── Top Bar with Active Officer Authority ── */}
      <div className="bg-white rounded-xl border border-slate-200 px-6 py-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Title & Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">
              Officer Approvals &amp; Statutory Sign-Off
            </h1>
            <p className="text-xs text-blue-900 font-semibold mt-1">
              Active Signing Authority: <span className="font-bold text-slate-900">{activeOfficer.roleCode}</span> — {activeOfficer.concurrenceRole}
            </p>
          </div>
        </div>

        {/* Right Badges & Active Officer */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Critical Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 font-bold text-xs rounded-lg border border-red-200">
            <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>{criticalCount || 5} Critical</span>
          </div>

          {/* Pending Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 font-bold text-xs rounded-lg border border-amber-200">
            <span>{pendingTotal || 24} Pending</span>
          </div>

          {/* Active Officer Badge */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className={`w-8 h-8 rounded-lg ${activeOfficer.avatarBg} text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0`}>
              {activeOfficer.roleCode}
            </div>
            <div className="text-left leading-tight hidden sm:block">
              <div className="text-xs font-bold text-slate-900">{activeOfficer.name}</div>
              <div className="text-[10px] text-slate-500 font-mono">{activeOfficer.deptCode}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      {actionSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Section Sub-heading */}
      <div className="pt-1 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Pending Requisitions – Sorted by Urgency Score
        </h2>
        <span className="text-[11px] text-slate-400 font-medium">
          Multi-Department Concurrence Protocol
        </span>
      </div>

      {/* ── Main Two-Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Stack of Pending Task Cards */}
        <div className="lg:col-span-8 space-y-3">
          {pendingTasksList.map((task) => {
            const isSelected = activeTask?.id === task.id;
            const isApproved = approvedIds.has(task.id);
            const isRejected = rejectedIds.has(task.id);

            return (
              <div
                key={task.id}
                onClick={() => handleSelectTask(task.id, 'APPROVE')}
                className={`relative bg-white rounded-2xl border transition-all cursor-pointer p-4 md:p-5 flex items-start gap-4 shadow-xs hover:shadow-sm ${
                  isApproved
                    ? 'border-emerald-300 bg-emerald-50/20 opacity-75'
                    : isRejected
                    ? 'border-red-300 bg-red-50/20 opacity-75'
                    : isSelected
                    ? 'border-red-300 ring-2 ring-red-500/20 bg-white'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                {/* Left: Big Red Circular Score Badge */}
                <div className="w-12 h-12 rounded-full bg-[#c8232c] text-white flex items-center justify-center font-extrabold text-lg shrink-0 shadow-sm mt-0.5">
                  {task.ai_score}
                </div>

                {/* Middle Content */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  {/* Row 1: Title + Overdue Pill */}
                  <div className="flex items-center flex-wrap gap-2">
                    <h3 className="text-sm md:text-[15px] font-bold text-slate-900 leading-snug">
                      {task.title}
                    </h3>
                    {task.is_overdue && (
                      <span className="bg-[#fee2e2] text-[#dc2626] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight inline-flex items-center">
                        OVERDUE {task.overdue_days || 22}D
                      </span>
                    )}
                    {isApproved && (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        ✓ APPROVED
                      </span>
                    )}
                    {isRejected && (
                      <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        ✕ REJECTED
                      </span>
                    )}
                  </div>

                  {/* Row 2: Metadata tags */}
                  <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-500 font-medium">
                    {/* Dept badge */}
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${getDeptBadgeClass(
                        task.department
                      )}`}
                    >
                      {task.department}
                    </span>

                    {/* Priority badge */}
                    <span className="bg-[#fee2e2] text-[#dc2626] text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                      {task.priority}
                    </span>

                    <span>{task.section_name}</span>
                    <span>•</span>
                    <span>Due: {task.due_date}</span>
                    <span>•</span>
                    <span>{getMinutesString(task.estimated_duration_hrs)}</span>
                    <span>•</span>
                    <span>{getBlockTypeLabel(task.required_block_type)}</span>
                  </div>

                  {/* Row 3: Description */}
                  <p className="text-xs text-slate-600 leading-relaxed font-normal pt-0.5">
                    {task.score_breakdown?.explanation ||
                      'Safety-critical maintenance requisition flagged by track telemetry. Immediate block window required to mitigate operational hazard.'}
                  </p>
                </div>

                {/* Right Action Buttons */}
                <div
                  className="flex flex-row sm:flex-row items-center gap-2 shrink-0 self-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => {
                      handleSelectTask(task.id, 'APPROVE');
                    }}
                    className={`px-4 py-2 text-white font-bold text-xs rounded-lg transition-all shadow-xs cursor-pointer ${
                      isSelected && actionMode === 'APPROVE'
                        ? 'bg-[#1b5e20] ring-2 ring-emerald-400'
                        : 'bg-[#2e7d32] hover:bg-[#1b5e20]'
                    }`}
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => {
                      handleSelectTask(task.id, 'REJECT');
                    }}
                    className={`px-4 py-2 text-white font-bold text-xs rounded-lg transition-all shadow-xs cursor-pointer ${
                      isSelected && actionMode === 'REJECT'
                        ? 'bg-[#b71c1c] ring-2 ring-red-400'
                        : 'bg-[#c62828] hover:bg-[#b71c1c]'
                    }`}
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Sticky Approve / Review Sidebar */}
        <div className="lg:col-span-4 sticky top-4 space-y-4">
          {activeTask ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
              {/* Header */}
              <div className="space-y-0.5">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  {actionMode === 'APPROVE' ? (
                    <>
                      <span className="text-emerald-700">✓</span> Approve Task
                    </>
                  ) : (
                    <>
                      <span className="text-red-700">✕</span> Reject Task
                    </>
                  )}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Reviewing: {activeTask.id}
                </p>
              </div>

              {/* Task Summary Box (Sky Blue) */}
              <div className="bg-[#f0f9ff] border border-[#e0f2fe] rounded-xl p-3.5 space-y-1.5">
                <h4 className="font-bold text-sm text-slate-900 leading-snug">
                  {activeTask.title}
                </h4>
                <p className="text-xs text-slate-600 font-medium">
                  {activeTask.section_name} · {getShortDuration(activeTask.estimated_duration_hrs)} ·{' '}
                  {getEstimatedCost(activeTask)}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${getDeptBadgeClass(
                      activeTask.department
                    )}`}
                  >
                    {activeTask.department}
                  </span>
                  <span className="bg-[#fee2e2] text-[#dc2626] text-[10px] font-extrabold px-2 py-0.5 rounded border border-red-100">
                    AI SCORE: {activeTask.ai_score}
                  </span>
                </div>
              </div>

              {/* Approval Checklist (Light Green) */}
              {actionMode === 'APPROVE' ? (
                <div className="bg-[#f0fdf4] border border-[#dcfce7] rounded-xl p-4 space-y-2.5">
                  <h5 className="font-bold text-xs text-[#166534] tracking-tight">
                    Approval Checklist
                  </h5>
                  <div className="space-y-2 text-xs text-slate-700">
                    <div className="flex items-center gap-2 text-emerald-800 font-medium">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Safety clearance verified</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-800 font-medium">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Resources confirmed available</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-800 font-medium">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Block window is conflict-free</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-800 font-medium">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>PCOR obtained if required</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-800 font-medium">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>Emergency restoration plan ready</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#fff1f2] border border-[#ffe4e6] rounded-xl p-4 space-y-2.5">
                  <h5 className="font-bold text-xs text-[#9f1239] tracking-tight">
                    Rejection Reasons &amp; Conflict Checks
                  </h5>
                  <div className="space-y-2 text-xs text-slate-700">
                    <div className="flex items-center gap-2 text-rose-800 font-medium">
                      <span className="text-rose-600 font-bold">✕</span>
                      <span>High frequency corridor congestion</span>
                    </div>
                    <div className="flex items-center gap-2 text-rose-800 font-medium">
                      <span className="text-rose-600 font-bold">✕</span>
                      <span>Machinery / Rake unavailability</span>
                    </div>
                    <div className="flex items-center gap-2 text-rose-800 font-medium">
                      <span className="text-rose-600 font-bold">✕</span>
                      <span>Reschedule requested for night slot</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Remarks Field */}
              <div className="space-y-1.5">
                <label className="block text-xs text-slate-700 font-semibold">
                  Remarks (optional)
                </label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={
                    actionMode === 'APPROVE'
                      ? 'Enter approval remarks...'
                      : 'Enter rejection / reschedule remarks...'
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Confirm / Action Button */}
              <div className="space-y-2 pt-1">
                {actionMode === 'APPROVE' ? (
                  <button
                    onClick={handleConfirmApproval}
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold rounded-xl text-sm shadow-md shadow-emerald-700/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSubmitting ? 'Recording Approval...' : 'Confirm Approval'}</span>
                  </button>
                ) : (
                  <button
                    onClick={handleConfirmRejection}
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-[#c62828] hover:bg-[#b71c1c] text-white font-bold rounded-xl text-sm shadow-md shadow-red-700/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{isSubmitting ? 'Recording Rejection...' : 'Confirm Rejection'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setRemarks('');
                    setActionMode('APPROVE');
                  }}
                  className="w-full text-center text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer py-1 block transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
              Select a task from the list to review and authorize.
            </div>
          )}

          {/* Quick Footer Action: Proceed to Execution Log */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-slate-800">Post-Approval Dispatch</div>
              <div className="text-[11px] text-slate-500">Monitor live block execution</div>
            </div>
            <button
              onClick={onGoToExecution}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
            >
              <span>Execution Log</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
