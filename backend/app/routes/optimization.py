from typing import List, Dict, Any
from fastapi import APIRouter
from pydantic import BaseModel
from app.models import OptimizationRequest
from app.database import db
from app.services.block_optimizer import block_optimizer

router = APIRouter(prefix="/optimization", tags=["Block Optimization"])

class ApplyRequest(BaseModel):
    optimized_windows: List[Dict[str, Any]]

@router.post("/run")
def run_optimization(req: OptimizationRequest):
    selected_tasks = db.tasks
    if req.selected_task_ids:
        selected_tasks = [t for t in db.tasks if t.get("id") in req.selected_task_ids]

    result = block_optimizer.run_optimization(
        tasks=selected_tasks,
        block_windows=db.block_windows,
        trains=db.trains,
        max_train_delay_mins=req.max_train_delay_mins,
        enable_multi_department_bundling=req.enable_multi_department_bundling,
        weight_safety=req.weight_safety,
        weight_punctuality=req.weight_punctuality
    )

    db.add_audit_log(
        actor="Google OR-Tools CP-SAT Solver",
        role="OPTIMIZER",
        action="OPTIMIZATION_SOLVED",
        category="OPTIMIZATION",
        details=f"Solved block schedule: {result['total_tasks_scheduled']} tasks scheduled, {result['conflicts_resolved']} conflicts resolved, {result['total_train_delay_avoided_mins']} min train delay saved.",
        severity="INFO"
    )
    return result

@router.post("/apply")
def apply_optimization_result(req: ApplyRequest):
    db.block_windows = req.optimized_windows
    # Update tasks status
    for win in req.optimized_windows:
        for t in win.get("assigned_tasks", []):
            for i, db_t in enumerate(db.tasks):
                if db_t.get("id") == t.get("id"):
                    db.tasks[i]["status"] = "SCHEDULED"
    
    db.add_audit_log(
        actor="Sr. DOM / Traffic Chief",
        role="TRAFFIC",
        action="OPTIMIZED_PLAN_COMMITTED",
        category="OPTIMIZATION",
        details=f"Committed AI Optimized Block Plan across {len(req.optimized_windows)} windows to official draft schedule.",
        severity="INFO"
    )
    return {"status": "success", "message": "Optimized schedule applied to active block roster"}
