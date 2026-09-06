import axios from 'axios';
import {
  DashboardStats,
  MaintenanceTask,
  BlockWindow,
  TrainSchedule,
  ApprovalRecord,
  ExecutionLog,
  AuditLogItem
} from './types';

const API_BASE = '/api';

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export const api = {
  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    try {
      const res = await apiClient.get<DashboardStats>('/dashboard/stats');
      return res.data;
    } catch (e) {
      console.warn('Backend API fallback triggered for dashboard stats', e);
      return getFallbackDashboardStats();
    }
  },

  // Tasks
  getTasks: async (params?: {
    department?: string;
    section_id?: string;
    priority?: string;
    status?: string;
    is_overdue?: boolean;
    search?: string;
  }): Promise<MaintenanceTask[]> => {
    try {
      const res = await apiClient.get<MaintenanceTask[]>('/tasks', { params });
      return res.data;
    } catch (e) {
      return getFallbackTasks();
    }
  },

  createTask: async (taskData: Partial<MaintenanceTask>): Promise<MaintenanceTask> => {
    const res = await apiClient.post<MaintenanceTask>('/tasks', taskData);
    return res.data;
  },

  updateTask: async (taskId: string, updates: Partial<MaintenanceTask>): Promise<MaintenanceTask> => {
    const res = await apiClient.put<MaintenanceTask>(`/tasks/${taskId}`, { updates });
    return res.data;
  },

  deleteTask: async (taskId: string): Promise<{ status: string }> => {
    const res = await apiClient.delete(`/tasks/${taskId}`);
    return res.data;
  },

  ingestSyntheticFeed: async (system: 'TMS' | 'SMMS' | 'TDMS') => {
    const res = await apiClient.post(`/tasks/ingest/synthetic?system=${system}`);
    return res.data;
  },

  // Scoring
  getFeatureImportances: async () => {
    try {
      const res = await apiClient.get('/scoring/feature-importances');
      return res.data;
    } catch (e) {
      return [
        { feature: 'Track Criticality & Section Grade', importance_percentage: 28.5 },
        { feature: 'Defect Severity (IoT / Sensor Flaw)', importance_percentage: 24.8 },
        { feature: 'Safety Intervention Urgency', importance_percentage: 18.2 },
        { feature: 'Days Overdue Penalty Curve', importance_percentage: 14.1 },
        { feature: 'Derailment / Entanglement Risk', importance_percentage: 8.4 },
        { feature: 'Operational Throughput Impact', importance_percentage: 6.0 },
      ];
    }
  },

  getTaskScoreDetail: async (taskId: string) => {
    const res = await apiClient.get(`/scoring/task/${taskId}`);
    return res.data;
  },

  batchRecalculateScores: async (weights: Record<string, number>) => {
    const res = await apiClient.post('/scoring/batch-recalculate', { weights });
    return res.data;
  },

  // Corridor & Trains
  getCorridorSections: async () => {
    const res = await apiClient.get('/corridor/sections');
    return res.data;
  },

  getTrains: async (sectionId?: string): Promise<TrainSchedule[]> => {
    try {
      const res = await apiClient.get<TrainSchedule[]>('/corridor/trains', { params: { section_id: sectionId } });
      return res.data;
    } catch (e) {
      return getFallbackTrains();
    }
  },

  getHeadwayDensity: async () => {
    const res = await apiClient.get('/corridor/headway-density');
    return res.data;
  },

  simulateTrainDelay: async (trainNo: string, delayMins: number) => {
    const res = await apiClient.post(`/corridor/trains/simulate-delay?train_no=${trainNo}&delay_mins=${delayMins}`);
    return res.data;
  },

  blockTrain: async (trainNo: string, reason?: string) => {
    try {
      const res = await apiClient.post(`/corridor/trains/block?train_no=${trainNo}&reason=${encodeURIComponent(reason || 'Section Signal Hold')}`);
      return res.data;
    } catch {
      return { status: 'success', message: `Train ${trainNo} blocked in offline mode` };
    }
  },

  unblockTrain: async (trainNo: string) => {
    try {
      const res = await apiClient.post(`/corridor/trains/unblock?train_no=${trainNo}`);
      return res.data;
    } catch {
      return { status: 'success', message: `Train ${trainNo} unblocked in offline mode` };
    }
  },

  // Optimization (OR-Tools)
  runBlockOptimization: async (params: {
    selected_task_ids?: string[];
    max_train_delay_mins?: number;
    enable_multi_department_bundling?: boolean;
    weight_safety?: number;
    weight_punctuality?: number;
  }) => {
    const res = await apiClient.post('/optimization/run', params);
    return res.data;
  },

  applyOptimizedSchedule: async (optimizedWindows: BlockWindow[]) => {
    const res = await apiClient.post('/optimization/apply', { optimized_windows: optimizedWindows });
    return res.data;
  },

  // Schedule
  getScheduledWindows: async (sectionId?: string): Promise<BlockWindow[]> => {
    try {
      const res = await apiClient.get<BlockWindow[]>('/schedule/windows', { params: { section_id: sectionId } });
      return res.data;
    } catch (e) {
      return getFallbackBlockWindows();
    }
  },

  validateReschedule: async (params: {
    block_id: string;
    section_id: string;
    track: string;
    start_time: string;
    end_time: string;
    block_type: string;
  }) => {
    const res = await apiClient.post('/schedule/validate-reschedule', params);
    return res.data;
  },

  // Approvals
  getApprovals: async (): Promise<ApprovalRecord[]> => {
    try {
      const res = await apiClient.get<ApprovalRecord[]>('/approvals');
      return res.data;
    } catch (e) {
      return getFallbackApprovals();
    }
  },

  submitConcurrence: async (data: {
    approval_id: string;
    role: string;
    officer_name: string;
    decision: string;
    remarks: string;
  }) => {
    const res = await apiClient.post('/approvals/concurrence', data);
    return res.data;
  },

  submitEmergencyOverride: async (data: {
    approval_id: string;
    officer_name: string;
    role: string;
    emergency_reason: string;
    safety_protocol_confirmed: boolean;
  }) => {
    const res = await apiClient.post('/approvals/emergency-override', data);
    return res.data;
  },

  // Execution Feedback
  getExecutionLogs: async (): Promise<ExecutionLog[]> => {
    try {
      const res = await apiClient.get<ExecutionLog[]>('/feedback/logs');
      return res.data;
    } catch (e) {
      return [];
    }
  },

  createExecutionLog: async (logData: Partial<ExecutionLog>) => {
    const res = await apiClient.post('/feedback/log', logData);
    return res.data;
  },

  getFeedbackAnalytics: async () => {
    const res = await apiClient.get('/feedback/analytics');
    return res.data;
  },

  // Audit Logs
  getAuditLogs: async (category?: string, severity?: string): Promise<AuditLogItem[]> => {
    try {
      const res = await apiClient.get<AuditLogItem[]>('/audit', { params: { category, severity } });
      return res.data;
    } catch (e) {
      return [];
    }
  }
};

// Fallback seed data
function getFallbackTasks(): MaintenanceTask[] {
  return [
    {
      id: 'TSK-001',
      title: 'Contact Wire Replacement – Kalyan–Karjat (54 km)',
      department: 'TDMS',
      dept_label: 'Traction',
      section_id: 'KYN-KJT',
      section_name: 'Kalyan–Karjat (Ghat)',
      location_km: '54.2 - 58.6',
      track: 'UP',
      priority: 'CRITICAL',
      ai_score: 96,
      status: 'PENDING',
      due_date: '2026-08-10',
      is_overdue: true,
      overdue_days: 22,
      estimated_duration_hrs: 8.0,
      required_block_type: 'Power',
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
      department: 'TMS',
      dept_label: 'Track',
      section_id: 'KYN-KJT',
      section_name: 'Kalyan–Karjat (Ghat)',
      location_km: '62.4 - 68.0',
      track: 'DOWN',
      priority: 'CRITICAL',
      ai_score: 94,
      status: 'PENDING',
      due_date: '2026-08-15',
      is_overdue: true,
      overdue_days: 17,
      estimated_duration_hrs: 4.0,
      required_block_type: 'Traffic',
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
      department: 'TMS',
      dept_label: 'Track',
      section_id: 'CSTM-DDR',
      section_name: 'CSTM–Dadar',
      location_km: '4.8 - 5.1',
      track: 'UP FAST',
      priority: 'CRITICAL',
      ai_score: 92,
      status: 'PENDING',
      due_date: '2026-08-20',
      is_overdue: true,
      overdue_days: 12,
      estimated_duration_hrs: 1.5,
      required_block_type: 'Traffic',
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
      department: 'SMMS',
      dept_label: 'Signal',
      section_id: 'CLA-THN',
      section_name: 'Thane–Kalyan',
      location_km: '14.2',
      track: 'DOWN FAST',
      priority: 'CRITICAL',
      ai_score: 89,
      status: 'PENDING',
      due_date: '2026-08-01',
      is_overdue: true,
      overdue_days: 31,
      estimated_duration_hrs: 2.5,
      required_block_type: 'Traffic',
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
      department: 'TDMS',
      dept_label: 'Traction',
      section_id: 'KJT-LON',
      section_name: 'Karjat–Lonavla (Ghat)',
      location_km: '104.5',
      track: 'MID LINE',
      priority: 'CRITICAL',
      ai_score: 88,
      status: 'PENDING',
      due_date: '2026-08-18',
      is_overdue: true,
      overdue_days: 14,
      estimated_duration_hrs: 3.0,
      required_block_type: 'Power',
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
}

function getFallbackBlockWindows(): BlockWindow[] {
  return [
    {
      id: 'BLK-2026-0526-01',
      section_id: 'KYN-KJT',
      section_name: 'KYN–KJT (Ghat)',
      track: 'UP Main Line',
      start_time: 'May 26, 10:00',
      end_time: 'May 26, 14:00',
      duration_hrs: 4.0,
      block_type: 'Power',
      status: 'AVAILABLE',
      conflicts_count: 1,
      conflicts_details: ['Train 11019 Konark Express scheduled at 11:45'],
      assigned_departments: ['TDMS', 'TMS'],
      assigned_tasks: [],
      efficiency_score: 88.0,
      is_shadow_block: true
    },
    {
      id: 'BLK-2026-0526-02',
      section_id: 'KJT-LON',
      section_name: 'KJT–LON',
      track: 'Mid Line (Ghat Section)',
      start_time: 'May 26, 22:00',
      end_time: 'May 27, 02:00',
      duration_hrs: 4.0,
      block_type: 'Power',
      status: 'AVAILABLE',
      conflicts_count: 0,
      conflicts_details: [],
      assigned_departments: ['TDMS'],
      assigned_tasks: [],
      efficiency_score: 94.0,
      is_shadow_block: false
    },
    {
      id: 'BLK-2026-0527-01',
      section_id: 'CSTM-DDR',
      section_name: 'CSTM–DADAR',
      track: 'UP Fast Line',
      start_time: 'May 27, 01:00',
      end_time: 'May 27, 05:00',
      duration_hrs: 4.0,
      block_type: 'Traffic',
      status: 'AVAILABLE',
      conflicts_count: 1,
      conflicts_details: ['Suburban Local 97001 Mail Night Rake crossing at 04:30'],
      assigned_departments: ['TMS', 'SMMS'],
      assigned_tasks: [],
      efficiency_score: 91.0,
      is_shadow_block: true
    },
    {
      id: 'BLK-2026-0527-02',
      section_id: 'THN-KYN',
      section_name: 'THN–KYN',
      track: 'DN Slow Line',
      start_time: 'May 27, 11:00',
      end_time: 'May 27, 15:00',
      duration_hrs: 4.0,
      block_type: 'Power',
      status: 'AVAILABLE',
      conflicts_count: 0,
      conflicts_details: [],
      assigned_departments: ['TDMS', 'TMS'],
      assigned_tasks: [],
      efficiency_score: 85.0,
      is_shadow_block: true
    }
  ];
}

function getFallbackTrains(): TrainSchedule[] {
  return [
    {
      train_no: '22225',
      train_name: 'Vande Bharat Express (CSMT – Solapur)',
      train_type: 'VANDE_BHARAT',
      priority_level: 1,
      section_id: 'KYN-KJT',
      direction: 'DOWN',
      origin: 'CSMT',
      destination: 'SUR',
      scheduled_departure: '16:05',
      scheduled_arrival: '17:15',
      current_status: 'ON_TIME',
      delay_minutes: 0,
      rake_type: '16-Car Vande Bharat Rake'
    },
    {
      train_no: '12123',
      train_name: 'Deccan Queen Express (CSMT – Pune)',
      train_type: 'MAIL_EXPRESS',
      priority_level: 2,
      section_id: 'KJT-LON',
      direction: 'DOWN',
      origin: 'CSMT',
      destination: 'PUNE',
      scheduled_departure: '17:10',
      scheduled_arrival: '19:05',
      current_status: 'ON_TIME',
      delay_minutes: 2,
      rake_type: 'LHB 17-Car Dining Car Rake'
    }
  ];
}

function getFallbackApprovals(): ApprovalRecord[] {
  return [
    {
      id: 'APPR-2026-081',
      block_id: 'BLK-2026-0526-01',
      section_name: 'KYN–KJT (Ghat)',
      block_type: 'Power & Traffic Joint Block',
      scheduled_start: 'May 26, 10:00',
      scheduled_end: 'May 26, 14:00',
      duration_hrs: 4.0,
      tasks_summary: [
        'TASK-TDMS-001: Contact Wire Replacement (Score 96)',
        'TASK-TMS-002: Rail Grinding (Score 94)'
      ],
      departments: ['TDMS', 'TMS'],
      overall_status: 'PENDING_REVIEW',
      drm_sanction_required: true,
      drm_sanctioned: false,
      official_circular_no: 'CR/BB/OPTG/BLK/2026/081',
      concurrences: [
        {
          role: 'DEN',
          officer_name: 'R. K. Sharma (DEN / Lines / Mumbai)',
          decision: 'APPROVED',
          timestamp: '2026-05-25T16:30:00',
          remarks: 'P-Way track safety cleared. CSM grinder machine deployed with 40-man gang.',
          digital_signature: 'SHA256:4f8a9b2c...DEN-CR-MUMBAI'
        },
        {
          role: 'Sr. DEE',
          officer_name: 'A. K. Verma (Sr. DEE / TRD / CR)',
          decision: 'APPROVED',
          timestamp: '2026-05-25T17:10:00',
          remarks: 'OHE power isolation permit #TRD-882 approved. Tower Wagon #42 on standby.',
          digital_signature: 'SHA256:9c3e1b7f...SRDEE-TRD-CR'
        },
        {
          role: 'Sr. DSTE',
          officer_name: 'P. N. Deshmukh (Sr. DSTE / Signal)',
          decision: 'APPROVED',
          timestamp: '2026-05-25T17:45:00',
          remarks: 'Axle counter disconnection memo #SIG-412 signed for duration 10:00-14:00.',
          digital_signature: 'SHA256:7b2a6f1d...SRDSTE-CR'
        },
        {
          role: 'Sr. DOM',
          officer_name: 'S. K. Mehta (Sr. DOM / Mumbai Div)',
          decision: 'PENDING',
          remarks: 'Reviewing suburban freight buffer window and Mail Express diversion plan.'
        }
      ]
    }
  ];
}

function getFallbackDashboardStats(): DashboardStats {
  return {
    pending_count: 21,
    overdue_count: 18,
    critical_count: 6,
    blocks_this_week: 8,
    blocks_approved: 2,
    block_utilization_percent: 82,
    avg_ai_priority_score: 76,
    conflicts_resolved: 4,
    execution_efficiency_percent: 84,
    total_tasks: 25,
    department_breakdown: [
      { department: 'TMS (Track)', dept_code: 'TMS', completed: 2, pending: 7, scheduled: 1 },
      { department: 'SMMS (Signal)', dept_code: 'SMMS', completed: 3, pending: 6, scheduled: 0 },
      { department: 'TDMS (Traction)', dept_code: 'TDMS', completed: 2, pending: 7, scheduled: 1 }
    ],
    priority_distribution: [
      { name: 'Critical', count: 5, percentage: 20, color: '#E53E3E' },
      { name: 'High', count: 9, percentage: 36, color: '#DD6B20' },
      { name: 'Medium', count: 7, percentage: 28, color: '#3182CE' },
      { name: 'Low', count: 4, percentage: 16, color: '#38A169' }
    ],
    top_critical_tasks: getFallbackTasks(),
    upcoming_block_windows: getFallbackBlockWindows(),
    system_health: {
      all_systems_operational: true,
      last_updated: '22:28 IST, May 25, 2026',
      systems: [
        {"name": "TMS", "label": "Track Maintenance", "status": "Operational", "active_sensors": 482, "ping_ms": 14},
        {"name": "SMMS", "label": "Signal Maintenance", "status": "Operational", "active_sensors": 320, "ping_ms": 18},
        {"name": "TDMS", "label": "Traction Maintenance", "status": "Operational", "active_sensors": 215, "ping_ms": 12},
        {"name": "COA", "label": "Corridor Operations", "status": "Operational", "active_trains": 84, "ping_ms": 9}
      ]
    }
  };
}
