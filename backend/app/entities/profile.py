from sqlalchemy import String, Text, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.connection import Base
class CandidateProfile(Base):
    __tablename__="candidate_profiles"
    id: Mapped[int]=mapped_column(primary_key=True)
    user_id: Mapped[int]=mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    phone: Mapped[str|None]=mapped_column(String(30))
    location: Mapped[str|None]=mapped_column(String(160))
    headline: Mapped[str|None]=mapped_column(String(180))
    skills: Mapped[str]=mapped_column(Text, default="")
    experience_years: Mapped[int]=mapped_column(Integer, default=0)
    user=relationship("User", back_populates="candidate_profile")
    resumes=relationship("Resume", back_populates="candidate", cascade="all, delete-orphan")
class RecruiterProfile(Base):
    __tablename__="recruiter_profiles"
    id: Mapped[int]=mapped_column(primary_key=True)
    user_id: Mapped[int]=mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    company_name: Mapped[str]=mapped_column(String(180), nullable=False)
    company_website: Mapped[str|None]=mapped_column(String(255))
    company_description: Mapped[str|None]=mapped_column(Text)
    company_location: Mapped[str|None]=mapped_column(String(160))
    user=relationship("User", back_populates="recruiter_profile")
    jobs=relationship("Job", back_populates="recruiter")
