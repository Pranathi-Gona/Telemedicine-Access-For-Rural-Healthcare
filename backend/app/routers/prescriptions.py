from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import require_role
from app.models.user import User
from app.models.prescription import Prescription
from app.schemas.prescription import PrescriptionCreateRequest
from app.services import patient_service, doctor_service, prescription_service

router = APIRouter(prefix="/api/prescriptions", tags=["prescriptions"])


def _serialize(p: Prescription):
    return {
        "id": p.id,
        "doctor_name": p.doctor.full_name,
        "patient_name": p.patient.full_name,
        "diagnosis": p.diagnosis,
        "instructions": p.instructions,
        "follow_up": p.follow_up,
        "created_at": p.created_at.isoformat(),
        "items": [
            {
                "medicine_name": i.medicine_name,
                "dosage": i.dosage,
                "frequency": i.frequency,
                "duration": i.duration,
                "instructions": i.instructions,
            }
            for i in p.items
        ],
    }


@router.get("/me")
def my_prescriptions(current_user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = patient_service.get_patient_profile(db, current_user)
    prescriptions = (
        db.query(Prescription)
        .filter(Prescription.patient_id == patient.id)
        .order_by(Prescription.created_at.desc())
        .all()
    )
    data = [_serialize(p) for p in prescriptions]
    return {"success": True, "message": f"{len(data)} prescription(s).", "data": data}


@router.get("/doctor/me")
def my_written_prescriptions(current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    prescriptions = (
        db.query(Prescription)
        .filter(Prescription.doctor_id == doctor.id)
        .order_by(Prescription.created_at.desc())
        .all()
    )
    data = [_serialize(p) for p in prescriptions]
    return {"success": True, "message": f"{len(data)} prescription(s).", "data": data}


@router.post("/appointment/{appointment_id}")
def create_prescription_for_appointment(
    appointment_id: int,
    payload: PrescriptionCreateRequest,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    prescription = prescription_service.create_prescription(db, doctor, appointment_id, payload)
    return {"success": True, "message": "Prescription created.", "data": {"id": prescription.id}}