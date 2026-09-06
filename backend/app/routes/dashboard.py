from fastapi import APIRouter
from app.database import db

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats")
def get_dashboard_stats():
    return db.get_dashboard_stats()

@router.get("/health")
def get_system_health():
    return db.system_health
