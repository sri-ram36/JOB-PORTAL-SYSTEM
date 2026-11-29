import enum
from sqlalchemy import String, Text, Integer, DateTime, ForeignKey, Enum, func, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.connection import Base
class EmploymentType(str, enum.Enum):
    FULL_TIME="Full-time"; PART_TIME="Part-time"; CONTRACT="Contract"; INTERNSHIP="Internship"; REMOTE="Remote"
class JobStatus(str, enum.Enum):
    OPEN="open"; CLOSED="closed"
class Job(Base):
    __tablename__="jobs"
    id: Mapped[int]=mapped_column(primary_key=True, index=True)
    recruiter_id: Mapped[int]=mapped_column(ForeignKey("recruiter_profiles.id", ondelete="CASCADE"), index=True)
    title: Mapped[str]=mapped_column(String(180), index=True)
    description: Mapped[str]=mapped_column(Text)
    location: Mapped[str]=mapped_column(String(160), index=True)
    min_salary: Mapped[int|None]=mapped_column(Integer)
    max_salary: Mapped[int|None]=mapped_column(Integer)
    employment_type: Mapped[EmploymentType]=mapped_column(Enum(EmploymentType, name="employment_type", values_callable=lambda enum_cls: [item.value for item in enum_cls]))
    skills: Mapped[str]=mapped_column(Text, default="")
    status: Mapped[JobStatus]=mapped_column(Enum(JobStatus, name="job_status", values_callable=lambda enum_cls: [item.value for item in enum_cls]), default=JobStatus.OPEN)
    created_at: Mapped[DateTime]=mapped_column(DateTime(timezone=True), server_default=func.now())
    recruiter=relationship("RecruiterProfile", back_populates="jobs")
    applications=relationship("Application", back_populates="job", cascade="all, delete-orphan")
