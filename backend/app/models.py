from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class ScoreBreakdown(BaseModel):
    criticality: float = 0.0
    severity: float = 0.0
    urgency: float = 0.0
    overdue_penalty: float = 0.0
    safety_risk: float = 0.0
    operational_impact: float = 0.0
    explanation: str = ""
    feature_weights: Dict[str, float] = {}

class MaintenanceTask(BaseModel):
    id: str
    title: str
    department: str  # TMS, SMMS, TDMS
    dept_label: str  # Track, Signal, Traction
    section_id: str
    section_name: str
    location_km: str
    track: str  # UP, DOWN, BOTH, UP SLOW, DN SLOW, UP FAST, DN FAST
    priority: str  # CRITICAL, HIGH, MEDIUM, LOW
    ai_score: int  # 0 - 100
    status: str  # PENDING, SCHEDULED, APPROVED, COMPLETED, REJECTED
    due_date: str
    is_overdue: bool = False
    overdue_days: int = 0
    estimated_duration_hrs: float = 2.0
    required_block_type: str = "Traffic"  # Power, Traffic, Integrated, Shadow
    machine_required: Optional[str] = None  # e.g., Tamping CSM, Tower Wagon, BCM, Rail Grinder RG-30
    speed_restriction_kmph: Optional[int] = None
    created_at: str
    score_breakdown: Optional[ScoreBreakdown] = None
    source_system: str = "TMS"  # TMS, SMMS, TDMS, MANUAL
    raw_telemetry: Optional[Dict[str, Any]] = None

class BlockWindow(BaseModel):
    id: str
    section_id: str
    section_name: str
    track: str
    start_time: str
    end_time: str
    duration_hrs: float
    block_type: str  # Power, Traffic, Integrated
    status: str  # AVAILABLE, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
    conflicts_count: int = 0
    conflicts_details: List[str] = []
    assigned_tasks: List[MaintenanceTask] = []
    assigned_departments: List[str] = []
    efficiency_score: float = 85.0
    is_shadow_block: bool = False

class TrainSchedule(BaseModel):
    train_no: str
    train_name: str
    train_type: str  # VANDE_BHARAT, MAIL_EXPRESS, SUBURBAN_LOCAL, FREIGHT
    priority_level: int  # 1 = Highest (Vande Bharat), 5 = Freight
    section_id: str
    direction: str  # UP, DOWN
    origin: str
    destination: str
    scheduled_departure: str
    scheduled_arrival: str
    current_status: str  # ON_TIME, DELAYED, RESCHEDULED, REGULATED
    delay_minutes: int = 0
    rake_type: str  # EMU 12-car, LHB 22-car, BOXN Freight

class OptimizationRequest(BaseModel):
    selected_task_ids: Optional[List[str]] = None
    max_train_delay_mins: int = 15
    enable_multi_department_bundling: bool = True
    target_date_range: str = "Next 7 Days"
    priority_threshold: int = 50
    weight_safety: float = 0.35
    weight_punctuality: float = 0.30
    weight_machine_utilization: float = 0.20
    weight_cost: float = 0.15

class OptimizationResult(BaseModel):
    run_id: str
    timestamp: str
    status: str
    total_tasks_scheduled: int
    critical_tasks_cleared: int
    conflicts_resolved: int
    total_train_delay_avoided_mins: int
    integrated_bundles_count: int
    machine_utilization_percent: float
    recommended_blocks: List[BlockWindow]
    audit_message: str

class ConcurrenceSignOff(BaseModel):
    role: str  # DEN, Sr.DOM, Sr.DEE, Sr.DSTE, DRM
    officer_name: str
    decision: str  # APPROVED, REJECTED, MODIFIED, PENDING
    timestamp: Optional[str] = None
    remarks: Optional[str] = None
    digital_signature: Optional[str] = None

class ApprovalRecord(BaseModel):
    id: str
    block_id: str
    section_name: str
    block_type: str
    scheduled_start: str
    scheduled_end: str
    duration_hrs: float
    tasks_summary: List[str]
    departments: List[str]
    overall_status: str  # PENDING_REVIEW, FULLY_APPROVED, REJECTED, MODIFICATION_REQUESTED, EMERGENCY_OVERRIDE
    concurrences: List[ConcurrenceSignOff]
    drm_sanction_required: bool = False
    drm_sanctioned: bool = False
    official_circular_no: Optional[str] = None

class ExecutionFeedback(BaseModel):
    id: str
    block_id: str
    task_id: str
    actual_start_time: str
    actual_end_time: str
    planned_duration_hrs: float
    actual_duration_hrs: float
    variance_mins: int
    work_completed_percentage: int
    speed_restriction_cleared: bool
    machine_breakdown_mins: int = 0
    bottlenecks_faced: Optional[str] = None
    efficiency_rating: int = 5
    ml_feedback_weight_adjustment: float = 0.0

class AuditLogItem(BaseModel):
    id: str
    timestamp: str
    actor: str
    role: str
    action: str
    category: str  # TASK, AI_SCORING, OPTIMIZATION, APPROVAL, EXECUTION, SENSOR_ALARM
    details: str
    severity: str  # INFO, WARNING, CRITICAL
