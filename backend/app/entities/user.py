import enum
from sqlalchemy import String, Boolean, DateTime, Enum, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.connection import Base
class Role(str, enum.Enum):
    CANDIDATE="candidate"
    RECRUITER="recruiter"
class User(Base):
    __tablename__="users"
    id: Mapped[int]=mapped_column(primary_key=True)
    full_name: Mapped[str]=mapped_column(String(120), nullable=False)
    email: Mapped[str]=mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str]=mapped_column(String(255), nullable=False)
    role: Mapped[Role]=mapped_column(Enum(Role, name="user_role", values_callable=lambda enum_cls: [item.value for item in enum_cls]), nullable=False)
    is_active: Mapped[bool]=mapped_column(Boolean, default=True)
    created_at: Mapped[DateTime]=mapped_column(DateTime(timezone=True), server_default=func.now())
    candidate_profile=relationship("CandidateProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    recruiter_profile=relationship("RecruiterProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    applications=relationship("Application", back_populates="candidate")
