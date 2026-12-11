from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import require_role
from app.models.user import User
from app.models.ai_assessment import AIAssessment
from app.schemas.ai import SymptomAssessmentRequest
from app.services import patient_service, ai_service

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/assess-symptoms")
def assess_symptoms(
    payload: SymptomAssessmentRequest,
    current_user: User = Depends(require_role("patient")),
    db: Session = Depends(get_db),
):
    patient = patient_service.get_patient_profile(db, current_user)

    age = None
    if patient.date_of_birth:
        today = date.today()
        age = today.year - patient.date_of_birth.year - (
            (today.month, today.day) < (patient.date_of_birth.month, patient.date_of_birth.day)
        )
    gender = patient.gender.value if patient.gender else None

    result = ai_service.assess_symptoms(payload.symptoms, age=age, gender=gender)

    assessment = AIAssessment(
        patient_id=patient.id,
        symptoms_input=", ".join(payload.symptoms),
        predicted_category=result.get("predicted_category"),
        suggested_specialty=result.get("suggested_specialty"),
        risk_indication=result.get("risk_indication"),
    )
    db.add(assessment)
    db.commit()

    return {"success": True, "message": "Assessment complete.", "data": result}


@router.get("/my-assessments")
def my_assessments(current_user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = patient_service.get_patient_profile(db, current_user)
    assessments = (
        db.query(AIAssessment)
        .filter(AIAssessment.patient_id == patient.id)
        .order_by(AIAssessment.created_at.desc())
        .all()
    )
    data = [
        {
            "id": a.id,
            "symptoms_input": a.symptoms_input,
            "predicted_category": a.predicted_category,
            "suggested_specialty": a.suggested_specialty,
            "risk_indication": a.risk_indication,
            "created_at": a.created_at.isoformat(),
        }
        for a in assessments
    ]
    return {"success": True, "message": f"{len(data)} assessment(s).", "data": data}