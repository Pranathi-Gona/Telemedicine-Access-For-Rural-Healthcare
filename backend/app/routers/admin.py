from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import require_role
from app.models.user import User
from app.schemas.admin import UserStatusUpdateRequest
from app.services import admin_service
from app.services.audit_service import list_audit_logs

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/dashboard")
def dashboard(current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return {"success": True, "message": "Dashboard stats", "data": admin_service.get_dashboard_stats(db)}


@router.get("/analytics/registrations")
def registrations(current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return {"success": True, "message": "Registrations by month", "data": admin_service.get_registrations_by_month(db)}


@router.get("/analytics/appointments")
def appointments_breakdown(current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return {"success": True, "message": "Appointments by status", "data": admin_service.get_appointments_by_status(db)}


@router.get("/patients")
def list_patients(current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    patients = admin_service.list_all_patients(db)
    data = [
        {
            "id": p.id,
            "full_name": p.full_name,
            "email": p.user.email,
            "status": p.user.status.value,
            "village": p.village,
            "district": p.district,
        }
        for p in patients
    ]
    return {"success": True, "message": f"{len(data)} patient(s).", "data": data}


@router.patch("/patients/{patient_id}/status")
def update_patient_status(
    patient_id: int,
    payload: UserStatusUpdateRequest,
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    admin_service.set_patient_status(db, current_user, patient_id, payload.status)
    return {"success": True, "message": "Status updated.", "data": None}


@router.get("/doctors")
def list_doctors(
    verification_status: Optional[str] = Query(None),
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    doctors = admin_service.list_all_doctors(db, verification_status)
    data = [
        {
            "id": d.id,
            "full_name": d.full_name,
            "email": d.user.email,
            "specialization": d.specialization,
            "verification_status": d.verification_status.value,
            "account_status": d.user.status.value,
        }
        for d in doctors
    ]
    return {"success": True, "message": f"{len(data)} doctor(s).", "data": data}


@router.patch("/doctors/{doctor_id}/verify")
def verify_doctor(doctor_id: int, current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    admin_service.verify_doctor(db, current_user, doctor_id)
    return {"success": True, "message": "Doctor verified.", "data": None}


@router.patch("/doctors/{doctor_id}/reject")
def reject_doctor(doctor_id: int, current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    admin_service.reject_doctor(db, current_user, doctor_id)
    return {"success": True, "message": "Doctor rejected.", "data": None}


@router.patch("/doctors/{doctor_id}/status")
def update_doctor_status(
    doctor_id: int,
    payload: UserStatusUpdateRequest,
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    admin_service.set_doctor_status(db, current_user, doctor_id, payload.status)
    return {"success": True, "message": "Status updated.", "data": None}


@router.get("/appointments")
def list_appointments(
    status: Optional[str] = Query(None),
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    appointments = admin_service.list_all_appointments(db, status)
    data = [
        {
            "id": a.id,
            "patient_name": a.patient.full_name,
            "doctor_name": a.doctor.full_name,
            "appointment_date": a.appointment_date.isoformat(),
            "appointment_time": a.appointment_time.strftime("%H:%M"),
            "status": a.status.value,
        }
        for a in appointments
    ]
    return {"success": True, "message": f"{len(data)} appointment(s).", "data": data}


@router.get("/audit-logs")
def audit_logs(current_user: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    logs = list_audit_logs(db)
    data = [
        {
            "id": l.id,
            "user_email": l.user.email if l.user else None,
            "action": l.action,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "details": l.details,
            "created_at": l.created_at.isoformat(),
        }
        for l in logs
    ]
    return {"success": True, "message": f"{len(data)} log(s).", "data": data}