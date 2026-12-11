from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status

from app.models.user import User, UserRole, UserStatus
from app.models.patient import Patient
from app.models.doctor import Doctor, VerificationStatus
from app.models.appointment import Appointment
from app.models.consultation import Consultation
from app.services.audit_service import log_action


def list_all_patients(db: Session) -> List[Patient]:
    return db.query(Patient).order_by(Patient.full_name).all()


def list_all_doctors(db: Session, verification_status: Optional[str] = None) -> List[Doctor]:
    query = db.query(Doctor)
    if verification_status:
        query = query.filter(Doctor.verification_status == verification_status)
    return query.order_by(Doctor.full_name).all()


def verify_doctor(db: Session, admin: User, doctor_id: int) -> Doctor:
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor not found.")
    doctor.verification_status = VerificationStatus.VERIFIED
    db.commit()
    db.refresh(doctor)
    log_action(db, admin.id, "doctor_verified", "doctor", doctor.id, f"Verified Dr. {doctor.full_name}")
    return doctor


def reject_doctor(db: Session, admin: User, doctor_id: int) -> Doctor:
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor not found.")
    doctor.verification_status = VerificationStatus.REJECTED
    db.commit()
    db.refresh(doctor)
    log_action(db, admin.id, "doctor_rejected", "doctor", doctor.id, f"Rejected Dr. {doctor.full_name}")
    return doctor


def set_patient_status(db: Session, admin: User, patient_id: int, new_status: str) -> User:
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Patient not found.")
    user = patient.user
    user.status = UserStatus(new_status)
    db.commit()
    log_action(db, admin.id, f"user_{new_status}", "patient", patient.id, f"Set {user.email} to {new_status}")
    return user


def set_doctor_status(db: Session, admin: User, doctor_id: int, new_status: str) -> User:
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor not found.")
    user = doctor.user
    user.status = UserStatus(new_status)
    db.commit()
    log_action(db, admin.id, f"user_{new_status}", "doctor", doctor.id, f"Set {user.email} to {new_status}")
    return user


def list_all_appointments(db: Session, status_filter: Optional[str] = None) -> List[Appointment]:
    query = db.query(Appointment)
    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    return (
        query.order_by(Appointment.appointment_date.desc(), Appointment.appointment_time.desc())
        .limit(200)
        .all()
    )


def get_dashboard_stats(db: Session) -> dict:
    return {
        "total_patients": db.query(func.count(Patient.id)).scalar(),
        "total_doctors": db.query(func.count(Doctor.id)).scalar(),
        "pending_doctors": db.query(func.count(Doctor.id)).filter(Doctor.verification_status == VerificationStatus.PENDING).scalar(),
        "verified_doctors": db.query(func.count(Doctor.id)).filter(Doctor.verification_status == VerificationStatus.VERIFIED).scalar(),
        "total_appointments": db.query(func.count(Appointment.id)).scalar(),
        "pending_appointments": db.query(func.count(Appointment.id)).filter(Appointment.status == "pending").scalar(),
        "confirmed_appointments": db.query(func.count(Appointment.id)).filter(Appointment.status == "confirmed").scalar(),
        "completed_appointments": db.query(func.count(Appointment.id)).filter(Appointment.status == "completed").scalar(),
        "total_consultations": db.query(func.count(Consultation.id)).scalar(),
    }


def get_registrations_by_month(db: Session) -> dict:
    patient_rows = (
        db.query(func.date_format(User.created_at, "%Y-%m").label("month"), func.count(User.id))
        .filter(User.role == UserRole.PATIENT)
        .group_by("month")
        .order_by("month")
        .all()
    )
    doctor_rows = (
        db.query(func.date_format(User.created_at, "%Y-%m").label("month"), func.count(User.id))
        .filter(User.role == UserRole.DOCTOR)
        .group_by("month")
        .order_by("month")
        .all()
    )
    return {
        "patients": [{"month": m, "count": c} for m, c in patient_rows],
        "doctors": [{"month": m, "count": c} for m, c in doctor_rows],
    }


def get_appointments_by_status(db: Session) -> list:
    rows = db.query(Appointment.status, func.count(Appointment.id)).group_by(Appointment.status).all()
    return [{"status": s.value, "count": c} for s, c in rows]