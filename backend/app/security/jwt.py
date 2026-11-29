from datetime import datetime,timedelta,timezone
from jose import jwt,JWTError
import bcrypt
from fastapi import Depends,HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.config.settings import settings
from app.database.connection import get_db
from app.entities.user import User
oauth=OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")
def hash_password(p): return bcrypt.hashpw(p.encode(),bcrypt.gensalt()).decode()
def verify_password(p,h):
    try: return bcrypt.checkpw(p.encode(),h.encode())
    except ValueError: return False
def create_token(user):
    exp=datetime.now(timezone.utc)+timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub":str(user.id),"role":user.role.value,"exp":exp},settings.JWT_SECRET_KEY,algorithm=settings.JWT_ALGORITHM)
def current_user(token:str=Depends(oauth),db:Session=Depends(get_db)):
    err=HTTPException(401,"Invalid or expired token",headers={"WWW-Authenticate":"Bearer"})
    try: uid=int(jwt.decode(token,settings.JWT_SECRET_KEY,algorithms=[settings.JWT_ALGORITHM]).get("sub"))
    except (JWTError,ValueError,TypeError): raise err
    user=db.query(User).filter_by(id=uid,is_active=True).first()
    if not user: raise err
    return user
def role_required(role):
    def check(user:User=Depends(current_user)):
        if user.role.value!=role: raise HTTPException(403,"Insufficient permissions")
        return user
    return check
