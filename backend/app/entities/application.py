import enum
from sqlalchemy import String, DateTime, ForeignKey, Enum, func, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.connection import Base
class ApplicationStatus(str, enum.Enum):
    SUBMITTED="Submitted"; UNDER_REVIEW="Under Review"; SHORTLISTED="Shortlisted"; REJECTED="Rejected"; HIRED="Hired"
class Resume(Base):
    __tablename__="resumes"
    id: Mapped[int]=mapped_column(primary_key=True)
    candidate_id: Mapped[int]=mapped_column(ForeignKey("candidate_profiles.id", ondelete="CASCADE"), index=True)
    original_filename: Mapped[str]=mapped_column(String(255))
    stored_filename: Mapped[str]=mapped_column(String(255), unique=True)
    content_type: Mapped[str]=mapped_column(String(120))
    candidate=relationship("CandidateProfile", back_populates="resumes")
    applications=relationship("Application", back_populates="resume")
class Application(Base):
    __tablename__="applications"
    id: Mapped[int]=mapped_column(primary_key=True, index=True)
    job_id: Mapped[int]=mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"), index=True)
    candidate_id: Mapped[int]=mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    resume_id: Mapped[int|None]=mapped_column(ForeignKey("resumes.id", ondelete="SET NULL"))
    cover_letter: Mapped[str|None]=mapped_column(String(3000))
    status: Mapped[ApplicationStatus]=mapped_column(Enum(ApplicationStatus, name="application_status", values_callable=lambda enum_cls: [item.value for item in enum_cls]), default=ApplicationStatus.SUBMITTED)
    applied_at: Mapped[DateTime]=mapped_column(DateTime(timezone=True), server_default=func.now())
    job=relationship("Job", back_populates="applications")
    candidate=relationship("User", back_populates="applications")
    resume=relationship("Resume", back_populates="applications")
