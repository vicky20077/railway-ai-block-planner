import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "AI Block Planner - Indian Railways"
    ZONE: str = "Central Railway"
    DIVISION: str = "Mumbai Division (CR)"
    TIMEZONE: str = "Asia/Kolkata"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = "sqlite:///./railway_planner.db"

settings = Settings()

SECTIONS = [
    {"id": "CSTM-DDR", "name": "CSMT – Dadar", "length_km": 9.0, "lines": 4, "speed_limit_kmph": 105, "type": "Suburban High Density"},
    {"id": "DDR-CLA", "name": "Dadar – Kurla", "length_km": 6.2, "lines": 4, "speed_limit_kmph": 105, "type": "Suburban Junction"},
    {"id": "CLA-THN", "name": "Kurla – Thane", "length_km": 18.5, "lines": 4, "speed_limit_kmph": 110, "type": "Suburban Quadruple"},
    {"id": "THN-KYN", "name": "Thane – Kalyan", "length_km": 20.3, "lines": 4, "speed_limit_kmph": 110, "type": "Suburban Quadruple"},
    {"id": "KYN-KJT", "name": "Kalyan – Karjat", "length_km": 46.1, "lines": 2, "speed_limit_kmph": 120, "type": "Mainline Dual Track"},
    {"id": "KJT-LON", "name": "Karjat – Lonavla (Ghat)", "length_km": 28.4, "lines": 3, "speed_limit_kmph": 60, "type": "Bhor Ghat Mountain 1:37"},
]

DEPARTMENTS = [
    {"code": "TMS", "name": "Track Management System (Engineering / P-Way)", "officer_role": "DEN"},
    {"code": "SMMS", "name": "Signal & Telecomm Management System", "officer_role": "Sr. DSTE"},
    {"code": "TDMS", "name": "Traction Distribution Management System (OHE)", "officer_role": "Sr. DEE/TRD"},
    {"code": "COA", "name": "Control Office Application (Traffic)", "officer_role": "Sr. DOM"},
]
