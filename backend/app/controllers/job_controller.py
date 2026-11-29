from fastapi import APIRouter,Depends,Query,HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.security.jwt import role_required
from app.dto.requests import JobCreate,JobUpdate
from app.entities.job import EmploymentType,Job
from app.entities.profile import RecruiterProfile
from app.services.job_service import JobService
router=APIRouter(prefix="/jobs",tags=["Jobs"])
@router.get("")
def search(keyword:str|None=None,skill:str|None=None,location:str|None=None,employment_type:EmploymentType|None=None,min_salary:int|None=Query(None,ge=0),max_salary:int|None=Query(None,ge=0),db:Session=Depends(get_db)):
 return JobService(db).search(keyword=keyword or skill,location=location,employment_type=employment_type,min_salary=min_salary,max_salary=max_salary)
@router.get("/recruiter/mine")
def mine(u=Depends(role_required("recruiter")),db:Session=Depends(get_db)):
 p=db.query(RecruiterProfile).filter_by(user_id=u.id).first()
 return [JobService(db).out(j) for j in db.query(Job).filter_by(recruiter_id=p.id).order_by(Job.created_at.desc()).all()]
@router.get("/{jid}")
def detail(jid:int,db:Session=Depends(get_db)):
 j=JobService(db).repo.get(jid)
 if not j: raise HTTPException(404,"Job not found")
 return JobService(db).out(j)
@router.post("",status_code=201)
def create(d:JobCreate,u=Depends(role_required("recruiter")),db:Session=Depends(get_db)): return JobService(db).create(u,d)
@router.put("/{jid}")
def update(jid:int,d:JobUpdate,u=Depends(role_required("recruiter")),db:Session=Depends(get_db)): return JobService(db).update(u,jid,d)
@router.delete("/{jid}")
def close(jid:int,u=Depends(role_required("recruiter")),db:Session=Depends(get_db)): return JobService(db).close(u,jid)
