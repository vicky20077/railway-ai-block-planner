import time
import random
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from app.database import db
from app.services.priority_engine import priority_engine

router = APIRouter(prefix="/tasks", tags=["Maintenance Tasks"])

class TaskCreateRequest(BaseModel):
    title: str
    department: str
    section_id: str
    section_name: str
    location_km: str
    track: str
    priority: str = "HIGH"
    due_date: str
    estimated_duration_hrs: float = 3.0
    required_block_type: str = "Traffic"
    machine_required: Optional[str] = None
    speed_restriction_kmph: Optional[int] = None
    source_system: str = "MANUAL"

class TaskUpdateRequest(BaseModel):
    updates: Dict[str, Any]

@router.get("")
def get_tasks(
    department: Optional[str] = Query(None),
    section_id: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    is_overdue: Optional[bool] = Query(None),
    search: Optional[str] = Query(None)
):
    results = db.tasks

    if department and department != "ALL":
        results = [t for t in results if t.get("department") == department]
    
    if section_id and section_id != "ALL":
        results = [t for t in results if t.get("section_id") == section_id]

    if priority and priority != "ALL":
        results = [t for t in results if t.get("priority") == priority]

    if status and status != "ALL":
        results = [t for t in results if t.get("status") == status]

    if is_overdue is not None:
        results = [t for t in results if t.get("is_overdue") == is_overdue]

    if search:
        s = search.lower()
        results = [
            t for t in results 
            if s in t.get("title", "").lower() 
            or s in t.get("id", "").lower() 
            or s in t.get("location_km", "").lower()
            or s in t.get("section_name", "").lower()
        ]

    # Sort critical and high AI scores first
    results = sorted(results, key=lambda x: x.get("ai_score", 0), reverse=True)
    return results

@router.get("/{task_id}")
def get_task_by_id(task_id: str):
    for t in db.tasks:
        if t.get("id") == task_id:
            return t
    raise HTTPException(status_code=404, detail="Task not found")

@router.post("")
def create_task(req: TaskCreateRequest):
    new_id = f"TASK-{req.department}-{len(db.tasks) + 1:03d}"
    dept_label = "Track" if req.department == "TMS" else "Signal" if req.department == "SMMS" else "Traction"
    
    task_dict = req.model_dump()
    task_dict["id"] = new_id
    task_dict["dept_label"] = dept_label
    task_dict["status"] = "PENDING"
    task_dict["is_overdue"] = False
    task_dict["overdue_days"] = 0
    task_dict["created_at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    
    # Calculate AI Score
    ai_result = priority_engine.calculate_task_priority(task_dict)
    task_dict["ai_score"] = ai_result["ai_score"]
    task_dict["score_breakdown"] = ai_result["breakdown"]

    db.tasks.insert(0, task_dict)
    db.add_audit_log(
        actor="DEN / Section Controller",
        role="ENGINEER",
        action="TASK_CREATED",
        category="TASK",
        details=f"Created task {new_id}: {req.title} with AI Priority Score {task_dict['ai_score']}/100.",
        severity="INFO"
    )
    return task_dict

@router.put("/{task_id}")
def update_task(task_id: str, req: TaskUpdateRequest):
    for i, t in enumerate(db.tasks):
        if t.get("id") == task_id:
            db.tasks[i].update(req.updates)
            # Recalculate score if needed
            ai_result = priority_engine.calculate_task_priority(db.tasks[i])
            db.tasks[i]["ai_score"] = ai_result["ai_score"]
            db.tasks[i]["score_breakdown"] = ai_result["breakdown"]
            return db.tasks[i]
    raise HTTPException(status_code=404, detail="Task not found")

@router.delete("/{task_id}")
def delete_task(task_id: str):
    for i, t in enumerate(db.tasks):
        if t.get("id") == task_id:
            removed = db.tasks.pop(i)
            db.add_audit_log(
                actor="System Operator",
                role="ADMIN",
                action="TASK_DELETED",
                category="TASK",
                details=f"Deleted task {task_id}: {removed.get('title')}",
                severity="WARNING"
            )
            return {"status": "success", "message": f"Task {task_id} deleted"}
    raise HTTPException(status_code=404, detail="Task not found")

@router.post("/ingest/synthetic")
def ingest_synthetic_sensor_feed(system: str = "TMS"):
    """
    Simulates real-time IoT/Sensor data ingestion from TMS, SMMS, or TDMS.
    """
    new_task = None
    if system == "TMS":
        new_task = {
            "id": f"TASK-TMS-{len(db.tasks) + 1:03d}",
            "title": f"USFD Flaw (Code 212-OBS) – Km {random.randint(10, 90)}.{random.randint(1, 9)}",
            "department": "TMS",
            "dept_label": "Track",
            "section_id": "KYN-KJT",
            "section_name": "Kalyan – Karjat",
            "location_km": f"{random.randint(50, 70)}.{random.randint(1, 9)}",
            "track": "UP",
            "priority": "HIGH",
            "due_date": "2026-09-04",
            "is_overdue": False,
            "overdue_days": 0,
            "estimated_duration_hrs": 3.0,
            "required_block_type": "Traffic",
            "machine_required": "USFD Trolley M-6",
            "source_system": "TMS_IOT_ULTRASONIC",
            "created_at": time.strftime("%Y-%m-%dT%H:%M:%S")
        }
    elif system == "TDMS":
        new_task = {
            "id": f"TASK-TDMS-{len(db.tasks) + 1:03d}",
            "title": f"OHE Dropper Loose Span Rectification – Km {random.randint(20, 80)}",
            "department": "TDMS",
            "dept_label": "Traction",
            "section_id": "CLA-THN",
            "section_name": "Kurla – Thane",
            "location_km": f"{random.randint(18, 25)}.{random.randint(1, 9)}",
            "track": "DOWN FAST",
            "priority": "HIGH",
            "due_date": "2026-09-03",
            "is_overdue": False,
            "overdue_days": 0,
            "estimated_duration_hrs": 2.5,
            "required_block_type": "Power",
            "machine_required": "Tower Wagon",
            "source_system": "TDMS_TELEMETRY",
            "created_at": time.strftime("%Y-%m-%dT%H:%M:%S")
        }
    else:  # SMMS
        new_task = {
            "id": f"TASK-SMMS-{len(db.tasks) + 1:03d}",
            "title": f"Point Detection Switch Voltage Drop Alarm – Jn {random.randint(101, 199)}",
            "department": "SMMS",
            "dept_label": "Signal",
            "section_id": "THN-KYN",
            "section_name": "Thane – Kalyan",
            "location_km": f"{random.randint(32, 44)}.{random.randint(1, 9)}",
            "track": "BOTH",
            "priority": "HIGH",
            "due_date": "2026-09-03",
            "is_overdue": False,
            "overdue_days": 0,
            "estimated_duration_hrs": 2.0,
            "required_block_type": "Traffic",
            "source_system": "SMMS_DATALOGGER",
            "created_at": time.strftime("%Y-%m-%dT%H:%M:%S")
        }

    ai_result = priority_engine.calculate_task_priority(new_task)
    new_task["ai_score"] = ai_result["ai_score"]
    new_task["score_breakdown"] = ai_result["breakdown"]
    new_task["status"] = "PENDING"

    db.tasks.insert(0, new_task)
    db.add_audit_log(
        actor=f"{system} Automated Telemetry Ingest",
        role="IOT_SYSTEM",
        action="SENSOR_DEFECT_INGESTED",
        category="SENSOR_ALARM",
        details=f"Live telemetry ingested: {new_task['id']} - {new_task['title']} with AI Priority Score {new_task['ai_score']}.",
        severity="WARNING"
    )
    return {"status": "success", "ingested_task": new_task}
