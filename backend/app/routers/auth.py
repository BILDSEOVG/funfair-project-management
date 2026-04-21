from fastapi import APIRouter, HTTPException, Depends, Header, Request
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta
from jose import jwt, JWTError
from slowapi import Limiter
from slowapi.util import get_remote_address
from ..config import get_settings

router = APIRouter(prefix="/api/auth", tags=["auth"])

settings = get_settings()
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24

# Rate limiter - 5 login attempts per minute per IP
limiter = Limiter(key_func=get_remote_address)


class LoginRequest(BaseModel):
    password: str


class LoginResponse(BaseModel):
    token: str
    expires_at: datetime


class VerifyResponse(BaseModel):
    valid: bool


def create_token() -> tuple[str, datetime]:
    expires_at = datetime.utcnow() + timedelta(hours=TOKEN_EXPIRE_HOURS)
    payload = {"exp": expires_at, "sub": "admin"}
    token = jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)
    return token, expires_at


def verify_admin_token(authorization: Optional[str] = Header(None)) -> bool:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.split(" ")[1]
    try:
        jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        return True
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


@router.post("/login", response_model=LoginResponse)
@limiter.limit("5/minute")
def login(login_data: LoginRequest, request: Request):
    if login_data.password != settings.admin_password:
        raise HTTPException(status_code=401, detail="Invalid password")

    token, expires_at = create_token()
    return LoginResponse(token=token, expires_at=expires_at)


@router.get("/verify", response_model=VerifyResponse)
def verify(is_admin: bool = Depends(verify_admin_token)):
    return VerifyResponse(valid=True)
