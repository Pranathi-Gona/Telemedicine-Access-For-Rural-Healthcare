import os
import uuid
from fastapi import HTTPException, status, UploadFile

from sqlalchemy.orm import Session

from app.models.medical_record import MedicalRecord
from app.models.patient import Patient
from app.models.user import User
from app.models.appointment import Appointment, AppointmentStatus
from app.models.doctor import Doctor

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
ALLOWED_CONTENT_TYPES = {"application/pdf", "image/jpeg", "image/png"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

_THIS_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(_THIS_DIR, "..", "..", "uploads", "medical_records")


def _ensure_upload_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


def upload_medical_record(db: Session, patient: Patient, uploader: User, file: UploadFile, record_type: str) -> MedicalRecord:
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only PDF, JPG, JPEG, and PNG files are allowed.")
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "File type could not be verified as PDF/JPG/PNG.")

    contents = file.file.read()
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "File exceeds the 10 MB size limit.")

    _ensure_upload_dir()
    stored_name = f"{uuid.uuid4().hex}{ext}"
    stored_path = os.path.join(UPLOAD_DIR, stored_name)
    with open(stored_path, "wb") as f:
        f.write(contents)

    record = MedicalRecord(
        patient_id=patient.id,
        uploaded_by_user_id=uploader.id,
        file_name=file.filename,
        file_path=stored_path,
        file_type=file.content_type,
        file_size_bytes=len(contents),
        record_type=record_type,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def list_patient_records(db: Session, patient: Patient):
    return (
        db.query(MedicalRecord)
        .filter(MedicalRecord.patient_id == patient.id)
        .order_by(MedicalRecord.uploaded_at.desc())
        .all()
    )


def get_record_for_download(db: Session, patient: Patient, record_id: int) -> MedicalRecord:
    record = (
        db.query(MedicalRecord)
        .filter(MedicalRecord.id == record_id, MedicalRecord.patient_id == patient.id)
        .first()
    )
    if not record:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Record not found.")
    return record


def _doctor_has_relationship(db: Session, doctor_id: int, patient_id: int) -> bool:
    """A doctor may access a patient's records only if they have (or had) a
    real appointment relationship — confirmed or completed. Pending, rejected,
    or cancelled appointments do NOT grant access."""
    exists = (
        db.query(Appointment)
        .filter(
            Appointment.doctor_id == doctor_id,
            Appointment.patient_id == patient_id,
            Appointment.status.in_([AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED]),
        )
        .first()
    )
    return exists is not None


def list_patient_records_for_doctor(db: Session, doctor: Doctor, patient_id: int):
    if not _doctor_has_relationship(db, doctor.id, patient_id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You don't have an appointment relationship with this patient.")
    return (
        db.query(MedicalRecord)
        .filter(MedicalRecord.patient_id == patient_id)
        .order_by(MedicalRecord.uploaded_at.desc())
        .all()
    )


def get_record_for_doctor(db: Session, doctor: Doctor, patient_id: int, record_id: int) -> MedicalRecord:
    if not _doctor_has_relationship(db, doctor.id, patient_id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You don't have an appointment relationship with this patient.")
    record = (
        db.query(MedicalRecord)
        .filter(MedicalRecord.id == record_id, MedicalRecord.patient_id == patient_id)
        .first()
    )
    if not record:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Record not found.")
    return record