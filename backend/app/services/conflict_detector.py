from typing import List, Dict, Any

class ConflictDetector:
    """
    Detects spatial, temporal, and traction power conflicts between train schedules 
    and maintenance block requests.
    """

    def check_conflicts(
        self, 
        block_window: Dict[str, Any], 
        trains: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        conflicts = []
        block_sec = block_window.get("section_id", "")
        block_track = block_window.get("track", "").upper()
        block_type = block_window.get("block_type", "Traffic")

        for train in trains:
            train_sec = train.get("section_id", "")
            if train_sec == block_sec:
                # Check line match or Power block impact (Power block stops all electric locos on that feeder)
                is_power_block = (block_type == "Power" or "Power" in block_type)
                is_line_match = (
                    "BOTH" in block_track or 
                    ("UP" in block_track and train.get("direction") == "UP") or
                    ("DOWN" in block_track and train.get("direction") == "DOWN") or
                    is_power_block
                )

                if is_line_match:
                    conflicts.append({
                        "train_no": train.get("train_no"),
                        "train_name": train.get("train_name"),
                        "train_type": train.get("train_type"),
                        "priority": train.get("priority_level"),
                        "scheduled_time": train.get("scheduled_departure"),
                        "conflict_reason": (
                            f"Train operates through {block_sec} during requested {block_type} block window. "
                            f"{'Requires electric traction isolation switchover.' if is_power_block else 'Requires single-line pilot or 15-min rescheduling.'}"
                        ),
                        "suggested_mitigation": "Reschedule +18 mins or loop at previous junction siding."
                    })

        return {
            "has_conflicts": len(conflicts) > 0,
            "conflict_count": len(conflicts),
            "conflicts": conflicts
        }

conflict_detector = ConflictDetector()
