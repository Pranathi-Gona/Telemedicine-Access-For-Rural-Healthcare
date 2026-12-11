from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, UserRole, UserStatus
from app.models.patient import Patient
from app.models.doctor import Doctor, VerificationStatus
from app.auth.security import hash_password, verify_password, create_access_token
from app.schemas.auth import PatientRegisterRequest, DoctorRegisterRequest
from app.services.audit_service import log_action
from app.services.notification_service import create_notification


def register_patient(db: Session, payload: PatientRegisterRequest) -> User:
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")

    user = User(
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=UserRole.PATIENT,
        status=UserStatus.ACTIVE,
        phone=payload.phone,
        preferred_language=payload.preferred_language,
    )
    db.add(user)
    db.flush()

    patient = Patient(
        user_id=user.id,
        full_name=payload.full_name,
        date_of_birth=payload.date_of_birth,
        gender=payload.gender,
        village=payload.village,
        district=payload.district,
        state=payload.state,
        address=payload.address,
        emergency_contact=payload.emergency_contact,
    )
    db.add(patient)
    db.commit()
    db.refresh(user)
    return user


def register_doctor(db: Session, payload: DoctorRegisterRequest) -> User:
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")

    user = User(
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=UserRole.DOCTOR,
        status=UserStatus.PENDING,
        phone=payload.phone,
        preferred_language=payload.preferred_language,
    )
    db.add(user)
    db.flush()

    doctor = Doctor(
        user_id=user.id,
        full_name=payload.full_name,
        specialization=payload.specialization,
        qualification=payload.qualification,
        experience_years=payload.experience_years,
        languages=payload.languages,
        consultation_fee=payload.consultation_fee,
        bio=payload.bio,
        verification_status=VerificationStatus.PENDING,
    )
    db.add(doctor)
    db.commit()
    db.refresh(user)

    admins = db.query(User).filter(User.role == UserRole.ADMIN).all()
    for admin in admins:
        create_notification(
            db, admin.id, "Doctor Verification Request",
            f"Dr. {payload.full_name} ({payload.specialization}) registered and is awaiting verification.",
            "doctor_verification_request",
        )

    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password.")
    if user.status == UserStatus.SUSPENDED:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account has been suspended.")
    log_action(db, user.id, "login", "user", user.id)
    return user


def build_token_response(user: User) -> dict:
    full_name = None
    if user.role == UserRole.PATIENT and user.patient_profile:
        full_name = user.patient_profile.full_name
    elif user.role == UserRole.DOCTOR and user.doctor_profile:
        full_name = user.doctor_profile.full_name

    token = create_access_token(subject=str(user.id), role=user.role.value)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "role": user.role.value,
            "status": user.status.value,
            "preferred_language": user.preferred_language,
            "full_name": full_name,
        },
    }