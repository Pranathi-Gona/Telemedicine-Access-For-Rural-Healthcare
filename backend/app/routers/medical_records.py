from fastapi import APIRouter, Depends, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import require_role
from app.models.user import User
from app.services import medical_record_service, patient_service, doctor_service
from app.services.audit_service import log_action

router = APIRouter(prefix="/api/medical-records", tags=["medical-records"])


@router.post("")
def upload_record(
    file: UploadFile = File(...),
    record_type: str = Form("other"),
    current_user: User = Depends(require_role("patient")),
    db: Session = Depends(get_db),
):
    patient = patient_service.get_patient_profile(db, current_user)
    record = medical_record_service.upload_medical_record(db, patient, current_user, file, record_type)
    return {"success": True, "message": "Record uploaded.", "data": {"id": record.id, "file_name": record.file_name}}


@router.get("")
def list_records(current_user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = patient_service.get_patient_profile(db, current_user)
    records = medical_record_service.list_patient_records(db, patient)
    data = [
        {
            "id": r.id,
            "file_name": r.file_name,
            "file_type": r.file_type,
            "file_size_bytes": r.file_size_bytes,
            "record_type": r.record_type,
            "uploaded_at": r.uploaded_at.isoformat(),
        }
        for r in records
    ]
    return {"success": True, "message": f"{len(data)} record(s).", "data": data}


@router.get("/{record_id}/download")
def download_record(
    record_id: int,
    current_user: User = Depends(require_role("patient")),
    db: Session = Depends(get_db),
):
    patient = patient_service.get_patient_profile(db, current_user)
    record = medical_record_service.get_record_for_download(db, patient, record_id)
    return FileResponse(record.file_path, filename=record.file_name, media_type=record.file_type)


@router.get("/patient/{patient_id}")
def list_records_for_patient(
    patient_id: int,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    records = medical_record_service.list_patient_records_for_doctor(db, doctor, patient_id)
    data = [
        {
            "id": r.id,
            "file_name": r.file_name,
            "file_type": r.file_type,
            "file_size_bytes": r.file_size_bytes,
            "record_type": r.record_type,
            "uploaded_at": r.uploaded_at.isoformat(),
        }
        for r in records
    ]
    log_action(db, current_user.id, "medical_records_list_viewed", "patient", patient_id, f"Dr. {doctor.full_name} viewed record list")
    return {"success": True, "message": f"{len(data)} record(s).", "data": data}


@router.get("/patient/{patient_id}/{record_id}/download")
def download_record_for_patient(
    patient_id: int,
    record_id: int,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    record = medical_record_service.get_record_for_doctor(db, doctor, patient_id, record_id)
    log_action(db, current_user.id, "medical_record_accessed", "medical_record", record.id, f"Dr. {doctor.full_name} accessed record {record.file_name}")
    return FileResponse(record.file_path, filename=record.file_name, media_type=record.file_type)