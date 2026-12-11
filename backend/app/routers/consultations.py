from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import get_current_user, require_role
from app.models.user import User
from app.schemas.consultation import ConsultationNotesRequest
from app.services import consultation_service, doctor_service

router = APIRouter(prefix="/api/consultations", tags=["consultations"])


@router.get("/{appointment_id}/join")
def join(appointment_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    data = consultation_service.get_join_info(db, current_user, appointment_id)
    return {"success": True, "message": "Join info", "data": data}


@router.patch("/{appointment_id}/end")
def end(appointment_id: int, current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    consultation_service.end_consultation(db, doctor, appointment_id)
    return {"success": True, "message": "Consultation ended.", "data": None}


@router.put("/{appointment_id}/notes")
def save_notes(
    appointment_id: int,
    payload: ConsultationNotesRequest,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    consultation_service.save_notes(db, doctor, appointment_id, payload)
    return {"success": True, "message": "Notes saved.", "data": None}


@router.get("/{appointment_id}/notes")
def get_notes(appointment_id: int, current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    notes = consultation_service.get_notes(db, doctor, appointment_id)
    return {"success": True, "message": "Notes", "data": notes}