from typing import Optional
from fastapi import APIRouter, Query
from app.database import db

router = APIRouter(prefix="/audit", tags=["Audit Logs & Compliance"])

@router.get("")
def get_audit_logs(category: Optional[str] = Query(None), severity: Optional[str] = Query(None)):
    logs = db.audit_logs
    if category and category != "ALL":
        logs = [l for l in logs if l.get("category") == category]
    if severity and severity != "ALL":
        logs = [l for l in logs if l.get("severity") == severity]
    return logs
