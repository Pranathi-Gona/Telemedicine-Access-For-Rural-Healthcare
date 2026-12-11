from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import require_role, get_current_user
from app.models.user import User
from app.schemas.appointment import (
    AppointmentCreateRequest, AppointmentStatusUpdateRequest,
    RescheduleRequest, RescheduleResponseRequest,
)
from app.services import appointment_service, patient_service, doctor_service

router = APIRouter(prefix="/api/appointments", tags=["appointments"])


@router.post("")
def book_appointment(
    payload: AppointmentCreateRequest,
    current_user: User = Depends(require_role("patient")),
    db: Session = Depends(get_db),
):
    patient = patient_service.get_patient_profile(db, current_user)
    appointment = appointment_service.create_appointment(db, patient, payload)
    return {
        "success": True,
        "message": "Appointment requested. You'll be notified once the doctor responds.",
        "data": {"id": appointment.id, "status": appointment.status.value},
    }


@router.get("/me")
def my_appointments(current_user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = patient_service.get_patient_profile(db, current_user)
    appointments = appointment_service.list_patient_appointments(db, patient)
    data = [_serialize_for_patient(a) for a in appointments]
    return {"success": True, "message": f"{len(data)} appointment(s).", "data": data}


@router.get("/doctor/me")
def my_doctor_appointments(current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    appointments = appointment_service.list_doctor_appointments(db, doctor)
    data = [_serialize_for_doctor(a) for a in appointments]
    return {"success": True, "message": f"{len(data)} appointment(s).", "data": data}


@router.patch("/{appointment_id}/status")
def update_status(
    appointment_id: int,
    payload: AppointmentStatusUpdateRequest,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    appointment = appointment_service.update_appointment_status(db, doctor, appointment_id, payload.status)
    return {"success": True, "message": f"Appointment {payload.status}.", "data": {"id": appointment.id, "status": appointment.status.value}}


@router.post("/{appointment_id}/reschedule-request")
def reschedule_request(
    appointment_id: int,
    payload: RescheduleRequest,
    current_user: User = Depends(require_role("patient")),
    db: Session = Depends(get_db),
):
    patient = patient_service.get_patient_profile(db, current_user)
    appointment = appointment_service.request_reschedule(db, patient, appointment_id, payload.new_date, payload.new_time)
    return {"success": True, "message": "Reschedule requested.", "data": {"id": appointment.id, "status": appointment.status.value}}


@router.patch("/{appointment_id}/reschedule-response")
def reschedule_response(
    appointment_id: int,
    payload: RescheduleResponseRequest,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    appointment = appointment_service.respond_to_reschedule(db, doctor, appointment_id, payload.action == "accept")
    return {"success": True, "message": f"Reschedule {payload.action}ed.", "data": {"id": appointment.id, "status": appointment.status.value}}


@router.patch("/{appointment_id}/cancel")
def cancel_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role.value == "patient":
        patient = patient_service.get_patient_profile(db, current_user)
        appointment = appointment_service.cancel_by_patient(db, patient, appointment_id)
    elif current_user.role.value == "doctor":
        doctor = doctor_service.get_doctor_by_user(db, current_user)
        appointment = appointment_service.cancel_by_doctor(db, doctor, appointment_id)
    else:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only patients or doctors can cancel appointments.")
    return {"success": True, "message": "Appointment cancelled.", "data": {"id": appointment.id, "status": appointment.status.value}}


@router.patch("/{appointment_id}/complete")
def complete_appointment(appointment_id: int, current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    appointment = appointment_service.mark_completed(db, doctor, appointment_id)
    return {"success": True, "message": "Appointment marked completed.", "data": {"id": appointment.id, "status": appointment.status.value}}


@router.patch("/{appointment_id}/no-show")
def no_show_appointment(appointment_id: int, current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    appointment = appointment_service.mark_no_show(db, doctor, appointment_id)
    return {"success": True, "message": "Appointment marked no-show.", "data": {"id": appointment.id, "status": appointment.status.value}}


def _serialize_for_patient(a):
    return {
        "id": a.id,
        "doctor_id": a.doctor_id,
        "doctor_name": a.doctor.full_name,
        "specialization": a.doctor.specialization,
        "appointment_date": a.appointment_date.isoformat(),
        "appointment_time": a.appointment_time.strftime("%H:%M"),
        "reason": a.reason,
        "status": a.status.value,
        "proposed_date": a.proposed_date.isoformat() if a.proposed_date else None,
        "proposed_time": a.proposed_time.strftime("%H:%M") if a.proposed_time else None,
    }


def _serialize_for_doctor(a):
    return {
        "id": a.id,
        "patient_id": a.patient_id,
        "patient_name": a.patient.full_name,
        "appointment_date": a.appointment_date.isoformat(),
        "appointment_time": a.appointment_time.strftime("%H:%M"),
        "reason": a.reason,
        "status": a.status.value,
        "proposed_date": a.proposed_date.isoformat() if a.proposed_date else None,
        "proposed_time": a.proposed_time.strftime("%H:%M") if a.proposed_time else None,
    }