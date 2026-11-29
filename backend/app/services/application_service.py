from fastapi import HTTPException
from app.entities.application import Application,ApplicationStatus,Resume
from app.entities.job import Job,JobStatus
from app.entities.profile import RecruiterProfile
class ApplicationService:
    def __init__(self,db): self.db=db
    def out(self,a): return {"id":a.id,"job_id":a.job_id,"job_title":a.job.title,"company_name":a.job.recruiter.company_name,"candidate_id":a.candidate_id,"candidate_name":a.candidate.full_name,"candidate_email":a.candidate.email,"resume_id":a.resume_id,"resume_filename":a.resume.original_filename if a.resume else None,"cover_letter":a.cover_letter,"status":a.status.value,"applied_at":a.applied_at}
    def apply(self,u,jid,d):
        j=self.db.query(Job).filter_by(id=jid,status=JobStatus.OPEN).first()
        if not j: raise HTTPException(404,"Job not available")
        if self.db.query(Application).filter_by(job_id=jid,candidate_id=u.id).first(): raise HTTPException(409,"Already applied")
        r=None
        if d.resume_id:
            r=self.db.query(Resume).join(Resume.candidate).filter(Resume.id==d.resume_id,Resume.candidate.has(user_id=u.id)).first()
            if not r: raise HTTPException(404,"Resume not found")
        a=Application(job_id=jid,candidate_id=u.id,resume_id=d.resume_id,cover_letter=d.cover_letter)
        self.db.add(a); self.db.commit(); self.db.refresh(a); return self.out(a)
    def candidate_list(self,u): return [self.out(a) for a in self.db.query(Application).filter_by(candidate_id=u.id).all()]
    def recruiter_list(self,u):
        return [self.out(a) for a in self.db.query(Application).join(Job).join(RecruiterProfile).filter(RecruiterProfile.user_id==u.id).all()]
    def update_status(self,u,aid,value):
        try: status=ApplicationStatus(value)
        except ValueError: raise HTTPException(422,"Invalid status")
        a=self.db.query(Application).join(Job).join(RecruiterProfile).filter(Application.id==aid,RecruiterProfile.user_id==u.id).first()
        if not a: raise HTTPException(404,"Application not found")
        a.status=status; self.db.commit(); self.db.refresh(a); return self.out(a)
