from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.dto.requests import RegisterRequest,LoginRequest
from app.services.auth_service import AuthService
router=APIRouter(prefix="/auth",tags=["Authentication"])
@router.post("/register",status_code=201)
def register(d:RegisterRequest,db:Session=Depends(get_db)): return AuthService(db).register(d)
@router.post("/login")
def login(d:LoginRequest,db:Session=Depends(get_db)): return AuthService(db).login(d)
