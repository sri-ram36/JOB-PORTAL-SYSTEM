from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter,Depends,UploadFile,File,HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.security.jwt import role_required
from app.config.settings import settings
from app.entities.application import Resume
from app.entities.profile import CandidateProfile
router=APIRouter(prefix="/candidates/me/resumes",tags=["Resumes"])
@router.get("")
def list_resumes(u=Depends(role_required("candidate")),db:Session=Depends(get_db)):
 p=db.query(CandidateProfile).filter_by(user_id=u.id).first()
 return [{"id":r.id,"filename":r.original_filename} for r in db.query(Resume).filter_by(candidate_id=p.id).all()]
@router.post("",status_code=201)
async def upload(file:UploadFile=File(...),u=Depends(role_required("candidate")),db:Session=Depends(get_db)):
 suffix=Path(file.filename or "").suffix.lower()
 if suffix not in {".pdf",".doc",".docx"}: raise HTTPException(400,"Upload PDF, DOC or DOCX")
 content=await file.read()
 if len(content)>settings.MAX_UPLOAD_SIZE_MB*1024*1024: raise HTTPException(413,"File exceeds 5 MB")
 p=db.query(CandidateProfile).filter_by(user_id=u.id).first()
 folder=Path(settings.UPLOAD_DIR); folder.mkdir(exist_ok=True,parents=True)
 stored=f"{uuid4().hex}{suffix}"; (folder/stored).write_bytes(content)
 r=Resume(candidate_id=p.id,original_filename=file.filename or stored,stored_filename=stored,content_type=file.content_type or "application/octet-stream")
 db.add(r); db.commit(); db.refresh(r)
 return {"id":r.id,"filename":r.original_filename}


# Secure resume download: candidates can access their own files; recruiters can
# access a resume only when the candidate applied to one of their jobs.
from fastapi.responses import FileResponse
from app.entities.application import Application
from app.entities.job import Job
from app.entities.profile import RecruiterProfile
from app.security.jwt import current_user

download_router = APIRouter(prefix="/resumes", tags=["Resumes"])
@download_router.get("/{resume_id}/download")
def download_resume(resume_id: int, u=Depends(current_user), db: Session=Depends(get_db)):
    resume = db.query(Resume).filter_by(id=resume_id).first()
    if not resume:
        raise HTTPException(404, "Resume not found")
    allowed = False
    if u.role.value == "candidate":
        candidate = db.query(CandidateProfile).filter_by(user_id=u.id).first()
        allowed = bool(candidate and candidate.id == resume.candidate_id)
    elif u.role.value == "recruiter":
        profile = db.query(RecruiterProfile).filter_by(user_id=u.id).first()
        if profile:
            allowed = db.query(Application).join(Job).filter(
                Application.resume_id == resume_id, Job.recruiter_id == profile.id
            ).first() is not None
    if not allowed:
        raise HTTPException(403, "You are not allowed to access this resume")
    file_path = Path(settings.UPLOAD_DIR) / resume.stored_filename
    if not file_path.is_file():
        raise HTTPException(404, "Resume file is missing from storage")
    return FileResponse(file_path, filename=resume.original_filename, media_type=resume.content_type)
