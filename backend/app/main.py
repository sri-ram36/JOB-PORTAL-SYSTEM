from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.database.connection import Base, engine
from app.entities import user, profile, job, application
from app.controllers import auth_controller, profile_controller, job_controller, application_controller, resume_controller

Base.metadata.create_all(bind=engine)
app = FastAPI(title=settings.APP_NAME, version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
for router in [auth_controller.router, profile_controller.router, job_controller.router, application_controller.router, resume_controller.router, resume_controller.download_router]:
    app.include_router(router, prefix="/api/v1")
@app.get("/health")
def health(): return {"status": "ok"}
@app.get("/")
def root(): return {"message": "TalentBridge API", "docs": "/docs"}
