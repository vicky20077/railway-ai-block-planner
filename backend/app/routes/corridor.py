import random
from typing import Optional
from fastapi import APIRouter
from app.config import SECTIONS
from app.database import db

router = APIRouter(prefix="/corridor", tags=["Corridor & Train Operations"])

@router.get("/sections")
def get_corridor_sections():
    sections_enhanced = []
    for sec in SECTIONS:
        trains_on_sec = [t for t in db.trains if t.get("section_id") == sec["id"]]
        tasks_on_sec = [t for t in db.tasks if t.get("section_id") == sec["id"]]
        sections_enhanced.append({
            **sec,
            "active_trains_count": len(trains_on_sec),
            "pending_maintenance_count": len(tasks_on_sec),
            "occupancy_rate_percent": min(95, 45 + (len(trains_on_sec) * 12)),
            "status": "NORMAL" if len(tasks_on_sec) < 5 else "CONGESTED"
        })
    return sections_enhanced

@router.get("/trains")
def get_trains(section_id: Optional[str] = None):
    trains = db.trains
    if section_id and section_id != "ALL":
        trains = [t for t in trains if t.get("section_id") == section_id]
    return trains

@router.get("/headway-density")
def get_headway_density():
    """
    Returns 24-hour section train density profile to visually locate low-traffic block windows.
    """
    hours = [f"{h:02d}:00" for h in range(24)]
    profiles = []
    
    for h_idx, hour in enumerate(hours):
        # Mumbai suburban pattern: Peak 08:00-11:00 and 17:00-21:00; Low midday 11:30-14:30; Night shadow 01:00-04:30
        h_val = int(hour.split(":")[0])
        is_peak = (8 <= h_val <= 11) or (17 <= h_val <= 21)
        is_night = (1 <= h_val <= 4)
        is_midday_slack = (11 <= h_val <= 14)

        if is_night:
            density = random.randint(3, 8)
            window_status = "OPTIMAL_SHADOW_WINDOW"
        elif is_midday_slack:
            density = random.randint(12, 18)
            window_status = "FEASIBLE_MIDDAY_WINDOW"
        elif is_peak:
            density = random.randint(35, 48)
            window_status = "CRITICAL_PEAK_LOCKED"
        else:
            density = random.randint(20, 28)
            window_status = "REGULAR_OPERATIONS"

        profiles.append({
            "hour": hour,
            "train_density_trains_per_hr": density,
            "window_status": window_status,
            "recommended_block_feasible": is_night or is_midday_slack
        })
    return profiles

@router.post("/trains/simulate-delay")
def simulate_train_delay(train_no: str, delay_mins: int = 20):
    for t in db.trains:
        if t.get("train_no") == train_no:
            t["delay_minutes"] += delay_mins
            t["current_status"] = "DELAYED"
            db.add_audit_log(
                actor="COA Real-Time Dispatcher",
                role="COA_FEED",
                action="TRAIN_DELAY_REGISTERED",
                category="SENSOR_ALARM",
                details=f"Train {train_no} ({t.get('train_name')}) delayed by {delay_mins} mins on {t.get('section_id')}.",
                severity="WARNING"
            )
            return {"status": "success", "train": t}
    return {"status": "error", "message": "Train not found"}

@router.post("/trains/block")
def block_train(train_no: str, reason: str = "Section Signal Hold"):
    for t in db.trains:
        if t.get("train_no") == train_no:
            t["current_status"] = "HELD_AT_SIGNAL"
            t["is_blocked"] = True
            db.add_audit_log(
                actor="Section Controller",
                role="CONTROLLER",
                action="TRAIN_SIGNAL_HOLD",
                category="SAFETY_EVENT",
                details=f"Train {train_no} ({t.get('train_name')}) BLOCKED and held at signal. Reason: {reason}",
                severity="CRITICAL"
            )
            return {"status": "success", "message": f"Train {train_no} held at signal", "train": t}
    return {"status": "success", "message": f"Train {train_no} held at signal (virtual)"}

@router.post("/trains/unblock")
def unblock_train(train_no: str):
    for t in db.trains:
        if t.get("train_no") == train_no:
            t["current_status"] = "ON_TIME"
            t["is_blocked"] = False
            db.add_audit_log(
                actor="Section Controller",
                role="CONTROLLER",
                action="TRAIN_SIGNAL_RESUMED",
                category="OPERATIONS",
                details=f"Train {train_no} ({t.get('train_name')}) block cleared. Resuming regular operations.",
                severity="INFO"
            )
            return {"status": "success", "message": f"Train {train_no} resumed", "train": t}
    return {"status": "success", "message": f"Train {train_no} resumed (virtual)"}

