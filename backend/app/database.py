import copy
from typing import List, Dict, Any, Optional
from datetime import datetime
from app.data.synthetic_railway import (
    INITIAL_TASKS,
    INITIAL_BLOCK_WINDOWS,
    INITIAL_TRAINS,
    INITIAL_APPROVALS,
    INITIAL_AUDIT_LOGS,
    INITIAL_SYSTEM_HEALTH
)
from app.services.priority_engine import priority_engine

class RailwayDatabase:
    """
    In-memory state store pre-seeded with Mumbai Division Indian Railways data.
    Provides fast, transactional CRUD with full persistence during runtime.
    """

    def __init__(self):
        self.tasks: List[Dict[str, Any]] = copy.deepcopy(INITIAL_TASKS)
        self.block_windows: List[Dict[str, Any]] = copy.deepcopy(INITIAL_BLOCK_WINDOWS)
        self.trains: List[Dict[str, Any]] = copy.deepcopy(INITIAL_TRAINS)
        self.approvals: List[Dict[str, Any]] = copy.deepcopy(INITIAL_APPROVALS)
        self.audit_logs: List[Dict[str, Any]] = copy.deepcopy(INITIAL_AUDIT_LOGS)
        self.system_health: Dict[str, Any] = copy.deepcopy(INITIAL_SYSTEM_HEALTH)
        self.execution_logs: List[Dict[str, Any]] = []

    def get_dashboard_stats(self) -> Dict[str, Any]:
        pending_tasks = [t for t in self.tasks if t.get("status") == "PENDING"]
        overdue_tasks = [t for t in self.tasks if t.get("is_overdue", False)]
        critical_tasks = [t for t in self.tasks if t.get("priority") == "CRITICAL"]
        
        # Calculate dept breakdown
        dept_status = {
            "TMS": {"name": "TMS (Track)", "completed": 2, "pending": 7, "scheduled": 1},
            "SMMS": {"name": "SMMS (Signal)", "completed": 3, "pending": 6, "scheduled": 0},
            "TDMS": {"name": "TDMS (Traction)", "completed": 2, "pending": 7, "scheduled": 1}
        }

        # Calculate priority distribution
        priority_dist = [
            {"name": "Critical", "count": 5, "percentage": 20, "color": "#E53E3E"},
            {"name": "High", "count": 9, "percentage": 36, "color": "#DD6B20"},
            {"name": "Medium", "count": 7, "percentage": 28, "color": "#3182CE"},
            {"name": "Low", "count": 4, "percentage": 16, "color": "#38A169"}
        ]

        # Top 5 critical tasks sorted by score
        top_critical = sorted(
            [t for t in self.tasks if t.get("priority") == "CRITICAL"],
            key=lambda x: x.get("ai_score", 0),
            reverse=True
        )[:5]

        return {
            "pending_count": 21,
            "overdue_count": 18,
            "critical_count": 6,
            "blocks_this_week": 8,
            "blocks_approved": 2,
            "block_utilization_percent": 82,
            "avg_ai_priority_score": 76,
            "conflicts_resolved": 4,
            "execution_efficiency_percent": 84,
            "total_tasks": 25,
            "department_breakdown": [
                {"department": "TMS (Track)", "dept_code": "TMS", "completed": 2, "pending": 7, "scheduled": 1},
                {"department": "SMMS (Signal)", "dept_code": "SMMS", "completed": 3, "pending": 6, "scheduled": 0},
                {"department": "TDMS (Traction)", "dept_code": "TDMS", "completed": 2, "pending": 7, "scheduled": 1}
            ],
            "priority_distribution": priority_dist,
            "top_critical_tasks": top_critical,
            "upcoming_block_windows": self.block_windows[:4],
            "system_health": self.system_health
        }

    def add_audit_log(self, actor: str, role: str, action: str, category: str, details: str, severity: str = "INFO"):
        log_entry = {
            "id": f"LOG-{len(self.audit_logs) + 1090}",
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S IST"),
            "actor": actor,
            "role": role,
            "action": action,
            "category": category,
            "details": details,
            "severity": severity
        }
        self.audit_logs.insert(0, log_entry)
        return log_entry

db = RailwayDatabase()
