from typing import Dict, Any, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import db
from app.services.priority_engine import priority_engine

router = APIRouter(prefix="/scoring", tags=["AI Priority Scoring"])

class RecalculateRequest(BaseModel):
    weights: Dict[str, float]

@router.get("/feature-importances")
def get_feature_importances():
    return priority_engine.get_feature_importances()

@router.get("/task/{task_id}")
def get_task_score_explanation(task_id: str):
    for t in db.tasks:
        if t.get("id") == task_id:
            res = priority_engine.calculate_task_priority(t)
            return {
                "task_id": task_id,
                "title": t.get("title"),
                "department": t.get("department"),
                "ai_score": res["ai_score"],
                "breakdown": res["breakdown"],
                "radar_data": [
                    {"subject": "Criticality", "score": res["breakdown"]["criticality"], "fullMark": 30},
                    {"subject": "Severity", "score": res["breakdown"]["severity"], "fullMark": 25},
                    {"subject": "Urgency", "score": res["breakdown"]["urgency"], "fullMark": 20},
                    {"subject": "Overdue Penalty", "score": res["breakdown"]["overdue_penalty"], "fullMark": 15},
                    {"subject": "Safety Risk", "score": res["breakdown"]["safety_risk"], "fullMark": 10},
                    {"subject": "Op Impact", "score": res["breakdown"]["operational_impact"], "fullMark": 10}
                ]
            }
    raise HTTPException(status_code=404, detail="Task not found")

@router.post("/batch-recalculate")
def batch_recalculate(req: RecalculateRequest):
    updated_tasks = []
    for t in db.tasks:
        res = priority_engine.calculate_task_priority(t, custom_weights=req.weights)
        t["ai_score"] = res["ai_score"]
        t["score_breakdown"] = res["breakdown"]
        updated_tasks.append(t)
    
    db.add_audit_log(
        actor="Chief Controller / DEN",
        role="CONTROLLER",
        action="WEIGHT_SENSITIVITY_TUNED",
        category="AI_SCORING",
        details=f"Recalculated priority scores across {len(updated_tasks)} tasks using custom sensitivity weights: {req.weights}.",
        severity="INFO"
    )
    return {
        "status": "success",
        "message": f"Successfully recomputed priority scores for {len(updated_tasks)} tasks.",
        "tasks": updated_tasks
    }
