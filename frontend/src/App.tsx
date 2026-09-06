import React, { useState, useEffect } from 'react';
import { Sidebar, TabId } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

import { EmergencyAlert } from './components/dashboard/EmergencyAlert';
import { KpiCards } from './components/dashboard/KpiCards';
import { UrgentTasksPanel } from './components/dashboard/UrgentTasksPanel';
import { UpcomingBlocksTable } from './components/dashboard/UpcomingBlocksTable';
import { AiInsightPanel } from './components/dashboard/AiInsightPanel';
import { SystemHealth } from './components/dashboard/SystemHealth';
import { QuickActions } from './components/dashboard/QuickActions';

import { MaintenanceTasksView } from './components/tasks/MaintenanceTasksView';
import { UrgentTasksView } from './components/tasks/UrgentTasksView';
import { TaskModal } from './components/tasks/TaskModal';
import { TaskDetailModal } from './components/tasks/TaskDetailModal';
import { TrainCorridorView } from './components/corridor/TrainCorridorView';
import { BlockOptimizationView } from './components/optimization/BlockOptimizationView';
import { WeeklyMonthlyPlanView } from './components/schedule/WeeklyMonthlyPlanView';
import { ReviewApprovalView } from './components/approval/ReviewApprovalView';
import { ExecutionFeedbackView } from './components/feedback/ExecutionFeedbackView';
import { AuditLogsView } from './components/audit/AuditLogsView';
import { LoginScreen } from './components/auth/LoginScreen';

import {
  DashboardStats,
  MaintenanceTask,
  BlockWindow,
  ApprovalRecord,
  UserRole
} from './services/types';
import { OfficerProfile, authService } from './services/auth';
import { api } from './services/api';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

/* ─── Inline Toast ─────────────────────────────── */
interface ToastProps { message: string; type?: 'success' | 'error'; onClose: () => void; }
const Toast: React.FC<ToastProps> = ({ message, type = 'success', onClose }) => (
  <div
    className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border max-w-sm text-sm font-medium animate-in slide-in-from-bottom-4 fade-in
      ${type === 'success' ? 'bg-slate-900 text-white border-slate-700' : 'bg-red-600 text-white border-red-500'}`}
  >
    {type === 'success'
      ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      : <XCircle className="w-4 h-4 shrink-0" />}
    <span className="text-xs">{message}</span>
    <button onClick={onClose} className="ml-auto text-white/50 hover:text-white transition-colors text-lg leading-none">×</button>
  </div>
);

/* ─── Page title lookup ─────────────────────────── */
const PAGE_TITLES: Record<TabId, { title: string; subtitle: string }> = {
  dashboard:    { title: 'Dashboard',           subtitle: 'Live control-room overview of Central Railway Mumbai Division' },
  tasks:        { title: 'Maintenance Tasks',   subtitle: 'Manage requisitions from Track (TMS), Signal (SMMS), and Traction (TDMS)' },
  urgent:       { title: 'Urgent Tasks',        subtitle: 'Safety-critical issues requiring immediate officer attention' },
  corridor:     { title: 'Train & Corridor',    subtitle: 'Live COA feed · Mumbai Division mainline headway profile' },
  optimization: { title: 'Block Planning',      subtitle: 'Automated conflict elimination & multi-department bundling' },
  schedule:     { title: 'Timetable',           subtitle: 'Weekly timetable & Joint Operating Circular (JOC)' },
  approval:     { title: 'Approvals',           subtitle: 'Multi-departmental concurrence & digital signatures' },
  audit:        { title: 'Safety History',      subtitle: 'Immutable statutory event log & compliance records' },
  reports:      { title: 'Reports',             subtitle: 'Post-block execution analytics & on-time performance feedback' },
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [activeOfficer, setActiveOfficer] = useState<OfficerProfile | null>(() => authService.getCurrentOfficer());
  const [userRole, setUserRole] = useState<UserRole>(() => activeOfficer?.id || 'DEN');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalTargetRole, setLoginModalTargetRole] = useState<UserRole>('DEN');

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [blockWindows, setBlockWindows] = useState<BlockWindow[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<MaintenanceTask | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => { loadAllData(); }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [s, t, w, a] = await Promise.all([
        api.getDashboardStats(),
        api.getTasks(),
        api.getScheduledWindows(),
        api.getApprovals(),
      ]);
      setStats(s);
      setTasks(t);
      setBlockWindows(w);
      setApprovals(a);
    } catch {
      showToast('Failed to fetch data from backend. Using offline fallback.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulateAlarm = async () => {
    try {
      const res = await api.ingestSyntheticFeed('TMS');
      showToast(`🚨 Test Alert: ${res.ingested_task.title} (Urgency: ${res.ingested_task.ai_score})`);
      loadAllData();
    } catch {
      showToast('Test alert generation failed.', 'error');
    }
  };

  const handleLoginSuccess = (officer: OfficerProfile) => {
    setActiveOfficer(officer);
    setUserRole(officer.id);
    setIsLoginModalOpen(false);
    showToast(`Signed in as ${officer.roleCode} (${officer.name}) • ${officer.concurrenceRole}`);
  };

  const handleOpenLoginModal = (targetRole?: UserRole) => {
    if (targetRole) setLoginModalTargetRole(targetRole);
    else setLoginModalTargetRole(userRole);
    setIsLoginModalOpen(true);
  };

  const handleSignOut = () => {
    authService.signOut();
    setActiveOfficer(null);
    showToast('Signed out from Control Room session.', 'success');
  };

  // If officer signed out completely, present full login screen
  if (!activeOfficer) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} initialRole={userRole} />;
  }

  const criticalTasks = tasks.filter(t => t.priority === 'CRITICAL' || t.ai_score >= 85);
  const pendingTasks  = tasks.filter(t => t.status === 'PENDING');
  const { title, subtitle } = PAGE_TITLES[activeTab] || PAGE_TITLES.dashboard;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        criticalCount={criticalTasks.length || 6}
        pendingApprovalsCount={approvals.length || 1}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          userRole={userRole}
          setUserRole={setUserRole}
          criticalCount={criticalTasks.length || 6}
          pendingCount={pendingTasks.length || 21}
          onSimulateAlarm={handleSimulateAlarm}
          onOpenLoginModal={handleOpenLoginModal}
          onSignOut={handleSignOut}
        />

        {/* Page heading strip */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-none">{title}</h2>
            <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
          </div>
          {/* Breadcrumb */}
          <span className="hidden md:inline-flex text-xs text-slate-500 font-mono bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
            CR / BB / {activeTab.toUpperCase()}
          </span>
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-3">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-sm text-slate-600 font-medium">Connecting to Control Room Feeds…</p>
              <p className="text-xs text-slate-400">TMS • SMMS • TDMS • COA</p>
            </div>
          </div>
        )}

        {/* Main content */}
        {!isLoading && (
          <main className="flex-1 overflow-y-auto p-5 space-y-4 max-w-[1600px] w-full mx-auto">
            {/* ── Dashboard (Action-Oriented Hierarchy) ── */}
            {activeTab === 'dashboard' && stats && (
              <div className="space-y-4">
                {/* 1. Emergency Alert */}
                <EmergencyAlert
                  criticalCount={criticalTasks.length || 6}
                  onViewCritical={() => setActiveTab('urgent')}
                />

                {/* 2. KPI Summary (5 concise cards) */}
                <KpiCards
                  stats={stats}
                  onCardClick={(type) => {
                    const map: Record<string, TabId> = {
                      critical: 'urgent',
                      overdue: 'urgent',
                      upcoming_blocks: 'schedule',
                      approved_blocks: 'approval',
                      track_time: 'schedule',
                    };
                    if (map[type]) setActiveTab(map[type]);
                  }}
                />

                {/* 3. Action-Oriented Core Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                  {/* Left Column: Urgent Tasks + Today's Blocks */}
                  <div className="xl:col-span-7 space-y-4">
                    <UrgentTasksPanel
                      tasks={criticalTasks}
                      onViewAll={() => setActiveTab('urgent')}
                      onSelectTask={setSelectedTaskDetail}
                    />

                    <UpcomingBlocksTable
                      windows={stats.upcoming_block_windows}
                      onViewAll={() => setActiveTab('schedule')}
                      onSelectWindow={() => setActiveTab('schedule')}
                    />
                  </div>

                  {/* Right Column: AI Insight + System Health + Shortcuts */}
                  <div className="xl:col-span-5 space-y-4">
                    <AiInsightPanel
                      tasks={criticalTasks}
                      onExploreMore={() => setActiveTab('urgent')}
                      onSelectTask={setSelectedTaskDetail}
                    />

                    <SystemHealth
                      healthData={stats.system_health}
                      onRefresh={loadAllData}
                    />

                    <QuickActions
                      onNavigate={setActiveTab}
                      onAddTask={() => setIsTaskModalOpen(true)}
                      onRunOptimization={() => setActiveTab('optimization')}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── Urgent Tasks Dedicated Triage ── */}
            {activeTab === 'urgent' && (
              <UrgentTasksView
                tasks={tasks}
                onSelectTask={setSelectedTaskDetail}
                onGoToApproval={() => setActiveTab('approval')}
                onGoToPlanning={() => setActiveTab('optimization')}
              />
            )}

            {/* ── Maintenance Tasks ── */}
            {activeTab === 'tasks' && (
              <MaintenanceTasksView
                tasks={tasks}
                onRefresh={loadAllData}
                onSelectTask={setSelectedTaskDetail}
                onAddTask={() => setIsTaskModalOpen(true)}
              />
            )}

            {/* ── Train & Corridor ── */}
            {activeTab === 'corridor' && (
              <TrainCorridorView onGoToOptimization={() => setActiveTab('optimization')} />
            )}

            {/* ── Block Planning (Optimization) ── */}
            {activeTab === 'optimization' && (
              <BlockOptimizationView
                tasks={tasks}
                onOptimizationApplied={loadAllData}
                onGoToSchedule={() => setActiveTab('schedule')}
              />
            )}

            {/* ── Timetable (Weekly/Monthly Plan) ── */}
            {activeTab === 'schedule' && (
              <WeeklyMonthlyPlanView
                blockWindows={blockWindows}
                tasks={tasks}
                onGoToApproval={() => setActiveTab('approval')}
              />
            )}

            {/* ── Approvals ── */}
            {activeTab === 'approval' && (
              <ReviewApprovalView
                tasks={tasks}
                approvals={approvals}
                currentUserRole={userRole}
                onRefresh={loadAllData}
                onGoToExecution={() => setActiveTab('reports')}
              />
            )}

            {/* ── Safety History (Audit Logs) ── */}
            {activeTab === 'audit' && <AuditLogsView />}

            {/* ── Reports (Execution Feedback) ── */}
            {activeTab === 'reports' && (
              <ExecutionFeedbackView onRefresh={loadAllData} />
            )}
          </main>
        )}
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onTaskCreated={loadAllData}
      />
      <TaskDetailModal
        task={selectedTaskDetail}
        onClose={() => setSelectedTaskDetail(null)}
        onGoToOptimize={() => {
          setSelectedTaskDetail(null);
          setActiveTab('optimization');
        }}
      />

      {/* Officer Login / Switch Dialog Modal */}
      {isLoginModalOpen && (
        <LoginScreen
          isModal={true}
          initialRole={loginModalTargetRole}
          onCloseModal={() => setIsLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

export default App;
