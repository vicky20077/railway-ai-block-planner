import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routes.dashboard import router as dashboard_router
from app.routes.tasks import router as tasks_router
from app.routes.scoring import router as scoring_router
from app.routes.corridor import router as corridor_router
from app.routes.optimization import router as optimization_router
from app.routes.schedule import router as schedule_router
from app.routes.approval import router as approval_router
from app.routes.feedback import router as feedback_router
from app.routes.audit import router as audit_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Full-stack AI Block Planner for Indian Railways (Central Railway - Mumbai Division)",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(tasks_router, prefix=settings.API_V1_STR)
app.include_router(scoring_router, prefix=settings.API_V1_STR)
app.include_router(corridor_router, prefix=settings.API_V1_STR)
app.include_router(optimization_router, prefix=settings.API_V1_STR)
app.include_router(schedule_router, prefix=settings.API_V1_STR)
app.include_router(approval_router, prefix=settings.API_V1_STR)
app.include_router(feedback_router, prefix=settings.API_V1_STR)
app.include_router(audit_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "system": settings.PROJECT_NAME,
        "division": settings.DIVISION,
        "zone": settings.ZONE,
        "status": "Operational",
        "docs": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
