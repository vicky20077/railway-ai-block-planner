from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import db
from app.services.conflict_detector import conflict_detector

router = APIRouter(prefix="/schedule", tags=["Weekly & Monthly Schedule"])

class RescheduleValidationRequest(BaseModel):
    block_id: str
    section_id: str
    track: str
    start_time: str
    end_time: str
    block_type: str

class WindowUpdateRequest(BaseModel):
    updates: Dict[str, Any]

@router.get("/windows")
def get_scheduled_windows(section_id: Optional[str] = None):
    windows = db.block_windows
    if section_id and section_id != "ALL":
        windows = [w for w in windows if w.get("section_id") == section_id]
    return windows

@router.post("/validate-reschedule")
def validate_reschedule(req: RescheduleValidationRequest):
    test_window = {
        "section_id": req.section_id,
        "track": req.track,
        "start_time": req.start_time,
        "end_time": req.end_time,
        "block_type": req.block_type
    }
    conflict_res = conflict_detector.check_conflicts(test_window, db.trains)
    return {
        "is_valid": not conflict_res["has_conflicts"],
        "conflict_count": conflict_res["conflict_count"],
        "conflicts": conflict_res["conflicts"],
        "recommendation": "Slot is feasible for maintenance sanction" if not conflict_res["has_conflicts"] else "Adjust time window by ±25 mins to clear Mail/Express headway."
    }

@router.put("/windows/{window_id}")
def update_window(window_id: str, req: WindowUpdateRequest):
    for i, w in enumerate(db.block_windows):
        if w.get("id") == window_id:
            db.block_windows[i].update(req.updates)
            return db.block_windows[i]
    raise HTTPException(status_code=404, detail="Block window not found")
