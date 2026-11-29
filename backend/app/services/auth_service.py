from fastapi import HTTPException
from app.entities.user import User,Role
from app.entities.profile import CandidateProfile,RecruiterProfile
from app.repositories.repositories import UserRepository
from app.security.jwt import hash_password,verify_password,create_token
class AuthService:
    def __init__(self,db): self.db=db; self.users=UserRepository(db)
    def _result(self,user): return {"access_token":create_token(user),"token_type":"bearer","user":{"id":user.id,"full_name":user.full_name,"email":user.email,"role":user.role.value}}
    def register(self,data):
        email=data.email.lower()
        if self.users.by_email(email): raise HTTPException(409,"Email already registered")
        if data.role==Role.RECRUITER and not (data.company_name or "").strip(): raise HTTPException(422,"Company name is required")
        u=User(full_name=data.full_name,email=email,password_hash=hash_password(data.password),role=data.role)
        self.db.add(u); self.db.flush()
        if data.role==Role.CANDIDATE: self.db.add(CandidateProfile(user_id=u.id))
        else: self.db.add(RecruiterProfile(user_id=u.id,company_name=data.company_name.strip()))
        self.db.commit(); self.db.refresh(u); return self._result(u)
    def login(self,data):
        u=self.users.by_email(data.email)
        if not u or not verify_password(data.password,u.password_hash): raise HTTPException(401,"Incorrect email or password")
        return self._result(u)
