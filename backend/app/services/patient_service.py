from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User
from app.models.patient import Patient
from app.schemas.patient import PatientProfileUpdateRequest


def get_patient_profile(db: Session, user: User) -> Patient:
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Patient profile not found.")
    return patient


def update_patient_profile(db: Session, user: User, payload: PatientProfileUpdateRequest) -> Patient:
    patient = get_patient_profile(db, user)
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(patient, field, value)
    db.commit()
    db.refresh(patient)
    return patient