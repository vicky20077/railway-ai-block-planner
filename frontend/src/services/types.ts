export type DepartmentCode = 'TMS' | 'SMMS' | 'TDMS' | 'COA';

export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type TaskStatus = 'PENDING' | 'SCHEDULED' | 'APPROVED' | 'COMPLETED' | 'REJECTED';

export type BlockType = 'Power' | 'Traffic' | 'Integrated' | 'Shadow';

export type UserRole = 'DEN' | 'Sr.DOM' | 'Sr.DEE' | 'Sr.DSTE' | 'DRM' | 'CONTROLLER';

export interface ScoreBreakdown {
  criticality: number;
  severity: number;
  urgency: number;
  overdue_penalty: number;
  safety_risk: number;
  operational_impact: number;
  explanation: string;
  feature_weights?: Record<string, number>;
}

export interface MaintenanceTask {
  id: string;
  title: string;
  department: DepartmentCode;
  dept_label: string;
  section_id: string;
  section_name: string;
  location_km: string;
  track: string;
  priority: PriorityLevel;
  ai_score: number;
  status: TaskStatus;
  due_date: string;
  is_overdue: boolean;
  overdue_days: number;
  estimated_duration_hrs: number;
  required_block_type: BlockType;
  machine_required?: string | null;
  speed_restriction_kmph?: number | null;
  created_at: string;
  score_breakdown?: ScoreBreakdown;
  source_system?: string;
  raw_telemetry?: Record<string, any>;
}

export interface BlockWindow {
  id: string;
  section_id: string;
  section_name: string;
  track: string;
  start_time: string;
  end_time: string;
  duration_hrs: number;
  block_type: BlockType;
  status: 'AVAILABLE' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  conflicts_count: number;
  conflicts_details: string[];
  assigned_tasks: MaintenanceTask[];
  assigned_departments: string[];
  efficiency_score: number;
  is_shadow_block: boolean;
}

export interface TrainSchedule {
  train_no: string;
  train_name: string;
  train_type: 'VANDE_BHARAT' | 'MAIL_EXPRESS' | 'SUBURBAN_LOCAL' | 'FREIGHT';
  priority_level: number;
  section_id: string;
  direction: 'UP' | 'DOWN';
  origin: string;
  destination: string;
  scheduled_departure: string;
  scheduled_arrival: string;
  current_status: 'ON_TIME' | 'DELAYED' | 'RESCHEDULED' | 'REGULATED';
  delay_minutes: number;
  rake_type: string;
}

export interface ConcurrenceSignOff {
  role: UserRole | string;
  officer_name: string;
  decision: 'APPROVED' | 'REJECTED' | 'MODIFIED' | 'PENDING' | 'EMERGENCY_OVERRIDE';
  timestamp?: string | null;
  remarks?: string | null;
  digital_signature?: string | null;
}

export interface ApprovalRecord {
  id: string;
  block_id: string;
  section_name: string;
  block_type: string;
  scheduled_start: string;
  scheduled_end: string;
  duration_hrs: number;
  tasks_summary: string[];
  departments: string[];
  overall_status: 'PENDING_REVIEW' | 'FULLY_APPROVED' | 'REJECTED' | 'MODIFICATION_REQUESTED' | 'EMERGENCY_OVERRIDE';
  concurrences: ConcurrenceSignOff[];
  drm_sanction_required: boolean;
  drm_sanctioned: boolean;
  official_circular_no?: string | null;
}

export interface ExecutionLog {
  id: string;
  block_id: string;
  task_id: string;
  task_title: string;
  section_name: string;
  department: string;
  planned_duration_hrs: number;
  actual_duration_hrs: number;
  variance_mins: number;
  work_completed_percentage: number;
  speed_restriction_cleared: boolean;
  machine_breakdown_mins: number;
  efficiency_rating: number;
  submitted_at: string;
  remarks?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  category: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface DashboardStats {
  pending_count: number;
  overdue_count: number;
  critical_count: number;
  blocks_this_week: number;
  blocks_approved: number;
  block_utilization_percent: number;
  avg_ai_priority_score: number;
  conflicts_resolved: number;
  execution_efficiency_percent: number;
  total_tasks: number;
  department_breakdown: {
    department: string;
    dept_code: string;
    completed: number;
    pending: number;
    scheduled: number;
  }[];
  priority_distribution: {
    name: string;
    count: number;
    percentage: number;
    color: string;
  }[];
  top_critical_tasks: MaintenanceTask[];
  upcoming_block_windows: BlockWindow[];
  system_health: {
    all_systems_operational: boolean;
    last_updated: string;
    systems: {
      name: string;
      label: string;
      status: string;
      active_sensors?: number;
      active_trains?: number;
      ping_ms: number;
    }[];
  };
}
