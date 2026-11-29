from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.security.jwt import role_required
from app.dto.requests import CandidateUpdate,RecruiterUpdate
from app.entities.profile import CandidateProfile,RecruiterProfile
router=APIRouter(tags=["Profiles"])
@router.get("/candidates/me")
def candidate_me(u=Depends(role_required("candidate")),db:Session=Depends(get_db)):
 p=db.query(CandidateProfile).filter_by(user_id=u.id).first()
 return {"id":p.id,"full_name":u.full_name,"email":u.email,"phone":p.phone,"location":p.location,"headline":p.headline,"skills":p.skills,"experience_years":p.experience_years}
@router.put("/candidates/me")
def candidate_update(d:CandidateUpdate,u=Depends(role_required("candidate")),db:Session=Depends(get_db)):
 p=db.query(CandidateProfile).filter_by(user_id=u.id).first()
 for k,v in d.model_dump().items(): setattr(p,k,", ".join(v) if k=="skills" else v)
 db.commit(); return candidate_me(u,db)
@router.get("/recruiters/me")
def recruiter_me(u=Depends(role_required("recruiter")),db:Session=Depends(get_db)):
 p=db.query(RecruiterProfile).filter_by(user_id=u.id).first()
 return {"id":p.id,"full_name":u.full_name,"email":u.email,"company_name":p.company_name,"company_website":p.company_website,"company_description":p.company_description,"company_location":p.company_location}
@router.put("/recruiters/me")
def recruiter_update(d:RecruiterUpdate,u=Depends(role_required("recruiter")),db:Session=Depends(get_db)):
 p=db.query(RecruiterProfile).filter_by(user_id=u.id).first()
 for k,v in d.model_dump().items(): setattr(p,k,v)
 db.commit(); return recruiter_me(u,db)
