from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import require_role
from app.models.user import User
from app.schemas.patient import PatientProfileUpdateRequest
from app.services import patient_service

router = APIRouter(prefix="/api/patients", tags=["patients"])


@router.get("/me")
def get_my_profile(current_user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = patient_service.get_patient_profile(db, current_user)
    return {
        "success": True,
        "message": "Profile",
        "data": {
            "id": patient.id,
            "email": current_user.email,
            "full_name": patient.full_name,
            "phone": current_user.phone,
            "date_of_birth": patient.date_of_birth.isoformat() if patient.date_of_birth else None,
            "gender": patient.gender.value if patient.gender else None,
            "village": patient.village,
            "district": patient.district,
            "state": patient.state,
            "address": patient.address,
            "emergency_contact": patient.emergency_contact,
            "preferred_language": current_user.preferred_language,
        },
    }


@router.put("/me")
def update_my_profile(
    payload: PatientProfileUpdateRequest,
    current_user: User = Depends(require_role("patient")),
    db: Session = Depends(get_db),
):
    patient_service.update_patient_profile(db, current_user, payload)
    return {"success": True, "message": "Profile updated.", "data": None}