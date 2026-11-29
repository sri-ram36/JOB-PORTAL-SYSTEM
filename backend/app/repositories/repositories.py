from sqlalchemy.orm import Session,joinedload
from sqlalchemy import or_
from app.entities.user import User
from app.entities.job import Job,JobStatus
class UserRepository:
    def __init__(self,db:Session): self.db=db
    def by_email(self,email): return self.db.query(User).filter(User.email==email.lower()).first()
class JobRepository:
    def __init__(self,db:Session): self.db=db
    def get(self,id): return self.db.query(Job).options(joinedload(Job.recruiter)).filter(Job.id==id).first()
    def search(self,keyword=None,location=None,employment_type=None,min_salary=None,max_salary=None):
        q=self.db.query(Job).options(joinedload(Job.recruiter)).filter(Job.status==JobStatus.OPEN)
        if keyword: q=q.filter(or_(Job.title.ilike(f"%{keyword}%"),Job.skills.ilike(f"%{keyword}%"),Job.description.ilike(f"%{keyword}%")))
        if location: q=q.filter(Job.location.ilike(f"%{location}%"))
        if employment_type: q=q.filter(Job.employment_type==employment_type)
        if min_salary is not None: q=q.filter((Job.max_salary.is_(None))|(Job.max_salary>=min_salary))
        if max_salary is not None: q=q.filter((Job.min_salary.is_(None))|(Job.min_salary<=max_salary))
        return q.order_by(Job.created_at.desc()).all()
