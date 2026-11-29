from pydantic import BaseModel, EmailStr, Field
from app.entities.user import Role
from app.entities.job import EmploymentType, JobStatus
class RegisterRequest(BaseModel):
    full_name: str=Field(min_length=2,max_length=120); email: EmailStr; password: str=Field(min_length=8,max_length=128); role: Role; company_name: str|None=None
class LoginRequest(BaseModel):
    email: EmailStr; password: str
class CandidateUpdate(BaseModel):
    phone: str|None=None; location: str|None=None; headline: str|None=None; skills: list[str]=[]; experience_years: int=Field(default=0,ge=0,le=60)
class RecruiterUpdate(BaseModel):
    company_name: str=Field(min_length=2,max_length=180); company_website: str|None=None; company_description: str|None=None; company_location: str|None=None
class JobCreate(BaseModel):
    title: str=Field(min_length=3,max_length=180); description: str=Field(min_length=20); location: str; min_salary: int|None=None; max_salary: int|None=None; employment_type: EmploymentType; skills: list[str]=[]
class JobUpdate(JobCreate):
    status: JobStatus=JobStatus.OPEN
class ApplicationCreate(BaseModel):
    resume_id: int|None=None; cover_letter: str|None=None
class StatusUpdate(BaseModel):
    status: str
