import time
import hashlib
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import db

router = APIRouter(prefix="/approvals", tags=["Human Review & Approval"])

class ConcurrenceRequest(BaseModel):
    approval_id: str
    role: str  # DEN, Sr.DOM, Sr.DEE, Sr.DSTE, DRM
    officer_name: str
    decision: str  # APPROVED, REJECTED, MODIFIED
    remarks: str

class EmergencyOverrideRequest(BaseModel):
    approval_id: str
    officer_name: str
    role: str
    emergency_reason: str
    safety_protocol_confirmed: bool

@router.get("")
def get_approvals():
    return db.approvals

@router.get("/{approval_id}")
def get_approval_by_id(approval_id: str):
    for app in db.approvals:
        if app.get("id") == approval_id:
            return app
    raise HTTPException(status_code=404, detail="Approval record not found")

@router.post("/concurrence")
def submit_concurrence(req: ConcurrenceRequest):
    for app in db.approvals:
        if app.get("id") == req.approval_id:
            timestamp_str = time.strftime("%Y-%m-%d %H:%M:%S IST")
            sig_raw = f"{req.approval_id}:{req.role}:{req.officer_name}:{timestamp_str}:{req.decision}"
            sig_hash = f"SHA256:{hashlib.sha256(sig_raw.encode()).hexdigest()[:16].upper()}...{req.role}-CR"

            # Update specific role concurrence
            updated = False
            for conc in app.get("concurrences", []):
                if conc.get("role") == req.role:
                    conc["decision"] = req.decision
                    conc["officer_name"] = req.officer_name
                    conc["timestamp"] = timestamp_str
                    conc["remarks"] = req.remarks
                    conc["digital_signature"] = sig_hash
                    updated = True
                    break

            if not updated:
                app["concurrences"].append({
                    "role": req.role,
                    "officer_name": req.officer_name,
                    "decision": req.decision,
                    "timestamp": timestamp_str,
                    "remarks": req.remarks,
                    "digital_signature": sig_hash
                })

            # Check if all required roles approved
            all_approved = all(c.get("decision") == "APPROVED" for c in app.get("concurrences", []))
            has_rejection = any(c.get("decision") == "REJECTED" for c in app.get("concurrences", []))

            if has_rejection:
                app["overall_status"] = "REJECTED"
            elif all_approved:
                app["overall_status"] = "FULLY_APPROVED"
                if not app.get("official_circular_no"):
                    app["official_circular_no"] = f"CR/BB/OPTG/BLK/2026/{req.approval_id.split('-')[-1]}"

            db.add_audit_log(
                actor=f"{req.officer_name} ({req.role})",
                role=req.role,
                action=f"CONCURRENCE_{req.decision}",
                category="APPROVAL",
                details=f"Concurrence decision '{req.decision}' recorded for block {app.get('block_id')} ({app.get('section_name')}). Remarks: '{req.remarks}'.",
                severity="INFO" if req.decision == "APPROVED" else "WARNING"
            )
            return {"status": "success", "approval": app}

    raise HTTPException(status_code=404, detail="Approval record not found")

@router.post("/emergency-override")
def submit_emergency_override(req: EmergencyOverrideRequest):
    for app in db.approvals:
        if app.get("id") == req.approval_id:
            timestamp_str = time.strftime("%Y-%m-%d %H:%M:%S IST")
            sig_hash = f"EMERGENCY-OVERRIDE:{hashlib.sha256(req.emergency_reason.encode()).hexdigest()[:16].upper()}"

            app["overall_status"] = "EMERGENCY_OVERRIDE"
            app["official_circular_no"] = f"CR/EMERGENCY/SANCTION/2026/{req.approval_id.split('-')[-1]}"
            app["concurrences"].append({
                "role": f"{req.role} [EMERGENCY OVERRIDE]",
                "officer_name": req.officer_name,
                "decision": "EMERGENCY_OVERRIDE",
                "timestamp": timestamp_str,
                "remarks": f"SAFETY CRITICAL OVERRIDE: {req.emergency_reason}",
                "digital_signature": sig_hash
            })

            db.add_audit_log(
                actor=f"{req.officer_name} ({req.role})",
                role=req.role,
                action="EMERGENCY_OVERRIDE_EXECUTED",
                category="APPROVAL",
                details=f"EMERGENCY OVERRIDE GRANTED for {app.get('section_name')}. Reason: {req.emergency_reason}",
                severity="CRITICAL"
            )
            return {"status": "success", "approval": app}

    raise HTTPException(status_code=404, detail="Approval record not found")
