import time
from typing import List, Optional
from fastapi import APIRouter
from pydantic import BaseModel
from app.database import db

router = APIRouter(prefix="/feedback", tags=["Execution Feedback & ML Learning"])

class ExecutionLogCreate(BaseModel):
    block_id: str
    task_id: str
    task_title: str
    section_name: str
    department: str
    planned_duration_hrs: float
    actual_duration_hrs: float
    work_completed_percentage: int = 100
    speed_restriction_cleared: bool = True
    machine_breakdown_mins: int = 0
    bottlenecks_faced: Optional[str] = None
    efficiency_rating: int = 5

@router.get("/logs")
def get_execution_logs():
    # If empty, return realistic seeded historical logs
    if not db.execution_logs:
        return [
            {
                "id": "FB-2026-091",
                "block_id": "BLK-2026-0524-01",
                "task_id": "TASK-TDMS-008",
                "task_title": "Section Insulator Overhaul – Kurla",
                "section_name": "Dadar – Kurla",
                "department": "TDMS",
                "planned_duration_hrs": 2.5,
                "actual_duration_hrs": 2.3,
                "variance_mins": -12,
                "work_completed_percentage": 100,
                "speed_restriction_cleared": True,
                "machine_breakdown_mins": 0,
                "efficiency_rating": 5,
                "submitted_at": "2026-05-24 18:30 IST",
                "remarks": "Completed 12 mins ahead of schedule. Tower wagon returned to siding on time."
            },
            {
                "id": "FB-2026-090",
                "block_id": "BLK-2026-0523-02",
                "task_id": "TASK-TMS-010",
                "task_title": "Deep Ballast Screening – Thane",
                "section_name": "Thane – Kalyan",
                "department": "TMS",
                "planned_duration_hrs": 4.0,
                "actual_duration_hrs": 4.25,
                "variance_mins": 15,
                "work_completed_percentage": 95,
                "speed_restriction_cleared": False,
                "machine_breakdown_mins": 10,
                "efficiency_rating": 4,
                "submitted_at": "2026-05-23 15:45 IST",
                "remarks": "BCM conveyor chute clogged for 10 mins. Imposed temporary caution 30 kmph for 24 hours."
            }
        ]
    return db.execution_logs

@router.post("/log")
def create_execution_log(req: ExecutionLogCreate):
    variance = int((req.actual_duration_hrs - req.planned_duration_hrs) * 60)
    log_dict = req.model_dump()
    log_dict["id"] = f"FB-2026-{len(db.execution_logs) + 100:03d}"
    log_dict["variance_mins"] = variance
    log_dict["submitted_at"] = time.strftime("%Y-%m-%d %H:%M IST")

    db.execution_logs.insert(0, log_dict)
    db.add_audit_log(
        actor="Site Section Engineer (SSE)",
        role="ENGINEER",
        action="EXECUTION_FEEDBACK_LOGGED",
        category="EXECUTION",
        details=f"Block {req.block_id} executed. Planned: {req.planned_duration_hrs}h, Actual: {req.actual_duration_hrs}h (Variance: {variance} mins). Work: {req.work_completed_percentage}%.",
        severity="INFO"
    )
    return {"status": "success", "log": log_dict}

@router.get("/analytics")
def get_feedback_analytics():
    return {
        "execution_efficiency_avg_percent": 84.2,
        "avg_duration_deviation_mins": 6.4,
        "on_time_clearance_rate_percent": 91.5,
        "speed_restrictions_eliminated_count": 28,
        "ml_duration_model_accuracy_percent": 89.8,
        "total_delay_minutes_saved_this_month": 410,
        "department_efficiency": [
            {"dept": "TMS (Track)", "efficiency": 82.5, "blocks_completed": 14},
            {"dept": "SMMS (Signal)", "efficiency": 88.0, "blocks_completed": 11},
            {"dept": "TDMS (Traction)", "efficiency": 86.2, "blocks_completed": 16}
        ]
    }
