from fastapi import HTTPException
from app.entities.job import Job,JobStatus
from app.entities.profile import RecruiterProfile
from app.repositories.repositories import JobRepository
class JobService:
    def __init__(self,db): self.db=db; self.repo=JobRepository(db)
    def out(self,j): return {"id":j.id,"title":j.title,"description":j.description,"location":j.location,"min_salary":j.min_salary,"max_salary":j.max_salary,"employment_type":j.employment_type.value,"skills":j.skills,"status":j.status.value,"created_at":j.created_at,"company_name":j.recruiter.company_name,"recruiter_id":j.recruiter.user_id}
    def search(self,**filters): return [self.out(j) for j in self.repo.search(**filters)]
    def create(self,u,d):
        p=self.db.query(RecruiterProfile).filter_by(user_id=u.id).first()
        j=Job(recruiter_id=p.id,title=d.title,description=d.description,location=d.location,min_salary=d.min_salary,max_salary=d.max_salary,employment_type=d.employment_type,skills=", ".join(d.skills))
        self.db.add(j); self.db.commit(); self.db.refresh(j); return self.out(self.repo.get(j.id))
    def update(self,u,jid,d):
        j=self.repo.get(jid)
        if not j: raise HTTPException(404,"Job not found")
        if j.recruiter.user_id!=u.id: raise HTTPException(403,"Not your job")
        for k,v in d.model_dump().items(): setattr(j,k,", ".join(v) if k=="skills" else v)
        self.db.commit(); self.db.refresh(j); return self.out(self.repo.get(j.id))
    def close(self,u,jid):
        j=self.repo.get(jid)
        if not j: raise HTTPException(404,"Job not found")
        if j.recruiter.user_id!=u.id: raise HTTPException(403,"Not your job")
        j.status=JobStatus.CLOSED; self.db.commit(); return {"message":"Job closed"}
