from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.security.jwt import role_required
from app.dto.requests import ApplicationCreate,StatusUpdate
from app.services.application_service import ApplicationService
router=APIRouter(prefix="/applications",tags=["Applications"])
@router.post("/jobs/{jid}",status_code=201)
def apply(jid:int,d:ApplicationCreate,u=Depends(role_required("candidate")),db:Session=Depends(get_db)): return ApplicationService(db).apply(u,jid,d)
@router.get("/candidate/me")
def candidate_apps(u=Depends(role_required("candidate")),db:Session=Depends(get_db)): return ApplicationService(db).candidate_list(u)
@router.get("/recruiter")
def recruiter_apps(u=Depends(role_required("recruiter")),db:Session=Depends(get_db)): return ApplicationService(db).recruiter_list(u)
@router.patch("/{aid}/status")
def status(aid:int,d:StatusUpdate,u=Depends(role_required("recruiter")),db:Session=Depends(get_db)): return ApplicationService(db).update_status(u,aid,d.status)
