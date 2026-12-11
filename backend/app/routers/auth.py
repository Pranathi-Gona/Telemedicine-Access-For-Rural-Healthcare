from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.auth import (
    PatientRegisterRequest, DoctorRegisterRequest, LoginRequest, TokenResponse,
)
from app.services import auth_service
from app.auth.dependencies import get_current_user
from app.models.user import User, UserRole

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register/patient", response_model=None)
def register_patient(payload: PatientRegisterRequest, db: Session = Depends(get_db)):
    user = auth_service.register_patient(db, payload)
    return {
        "success": True,
        "message": "Registration successful. You can now log in.",
        "data": auth_service.build_token_response(user),
    }


@router.post("/register/doctor", response_model=None)
def register_doctor(payload: DoctorRegisterRequest, db: Session = Depends(get_db)):
    user = auth_service.register_doctor(db, payload)
    return {
        "success": True,
        "message": "Registration submitted. Your account is pending admin verification.",
        "data": auth_service.build_token_response(user),
    }


@router.post("/login", response_model=None)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = auth_service.authenticate_user(db, payload.email, payload.password)
    return {
        "success": True,
        "message": "Login successful.",
        "data": auth_service.build_token_response(user),
    }


@router.get("/me", response_model=None)
def get_me(current_user: User = Depends(get_current_user)):
    full_name = None
    if current_user.role == UserRole.PATIENT and current_user.patient_profile:
        full_name = current_user.patient_profile.full_name
    elif current_user.role == UserRole.DOCTOR and current_user.doctor_profile:
        full_name = current_user.doctor_profile.full_name

    return {
        "success": True,
        "message": "Current user",
        "data": {
            "id": current_user.id,
            "email": current_user.email,
            "role": current_user.role.value,
            "status": current_user.status.value,
            "preferred_language": current_user.preferred_language,
            "full_name": full_name,
        },
    }