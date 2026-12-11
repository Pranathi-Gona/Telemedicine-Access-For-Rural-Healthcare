from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.appointment import Appointment, AppointmentStatus
from app.models.doctor import Doctor, VerificationStatus
from app.models.patient import Patient
from app.schemas.appointment import AppointmentCreateRequest
from app.services.notification_service import create_notification

ACTIVE_STATUSES = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED, AppointmentStatus.RESCHEDULE_REQUESTED]


def create_appointment(db: Session, patient: Patient, payload: AppointmentCreateRequest) -> Appointment:
    doctor = (
        db.query(Doctor)
        .filter(Doctor.id == payload.doctor_id, Doctor.verification_status == VerificationStatus.VERIFIED)
        .first()
    )
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor not found or not verified.")

    # Lock any matching active row before deciding — narrows (does not fully
    # eliminate) the race window between two near-simultaneous bookings.
    existing = (
        db.query(Appointment)
        .filter(
            Appointment.doctor_id == payload.doctor_id,
            Appointment.appointment_date == payload.appointment_date,
            Appointment.appointment_time == payload.appointment_time,
            Appointment.status.in_(ACTIVE_STATUSES),
        )
        .with_for_update()
        .first()
    )
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "This slot was just taken. Please choose another time.")

    appointment = Appointment(
        patient_id=patient.id,
        doctor_id=payload.doctor_id,
        appointment_date=payload.appointment_date,
        appointment_time=payload.appointment_time,
        reason=payload.reason,
        status=AppointmentStatus.PENDING,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    create_notification(
        db, doctor.user_id, "New Appointment Request",
        f"{patient.full_name} requested an appointment on {payload.appointment_date} at {payload.appointment_time}.",
        "new_appointment",
    )
    return appointment


def list_patient_appointments(db: Session, patient: Patient):
    return (
        db.query(Appointment)
        .filter(Appointment.patient_id == patient.id)
        .order_by(Appointment.appointment_date.desc(), Appointment.appointment_time.desc())
        .all()
    )


def list_doctor_appointments(db: Session, doctor: Doctor):
    return (
        db.query(Appointment)
        .filter(Appointment.doctor_id == doctor.id)
        .order_by(Appointment.appointment_date.desc(), Appointment.appointment_time.desc())
        .all()
    )


def update_appointment_status(db: Session, doctor: Doctor, appointment_id: int, new_status: str) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status != AppointmentStatus.PENDING:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only pending appointments can be confirmed or rejected.")

    appointment.status = AppointmentStatus.CONFIRMED if new_status == "confirmed" else AppointmentStatus.REJECTED
    db.commit()
    db.refresh(appointment)

    title = "Appointment Confirmed" if new_status == "confirmed" else "Appointment Rejected"
    message = (
        f"Dr. {doctor.full_name} confirmed your appointment on {appointment.appointment_date}."
        if new_status == "confirmed"
        else f"Dr. {doctor.full_name} was unable to accept your appointment on {appointment.appointment_date}."
    )
    create_notification(db, appointment.patient.user_id, title, message, f"appointment_{new_status}")
    return appointment


def request_reschedule(db: Session, patient: Patient, appointment_id: int, new_date, new_time) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.patient_id == patient.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status != AppointmentStatus.CONFIRMED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only confirmed appointments can have a reschedule requested.")

    appointment.proposed_date = new_date
    appointment.proposed_time = new_time
    appointment.status = AppointmentStatus.RESCHEDULE_REQUESTED
    db.commit()
    db.refresh(appointment)

    create_notification(
        db, appointment.doctor.user_id, "Reschedule Requested",
        f"{patient.full_name} requested to reschedule to {new_date} {new_time}.",
        "reschedule_requested",
    )
    return appointment


def respond_to_reschedule(db: Session, doctor: Doctor, appointment_id: int, accept: bool) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status != AppointmentStatus.RESCHEDULE_REQUESTED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This appointment has no pending reschedule request.")

    if accept:
        appointment.appointment_date = appointment.proposed_date
        appointment.appointment_time = appointment.proposed_time
        title = "Reschedule Accepted"
        message = f"Dr. {doctor.full_name} accepted your new time: {appointment.appointment_date} {appointment.appointment_time}."
    else:
        title = "Reschedule Declined"
        message = f"Dr. {doctor.full_name} declined your reschedule request. Your original time is still confirmed."

    appointment.status = AppointmentStatus.CONFIRMED
    appointment.proposed_date = None
    appointment.proposed_time = None
    db.commit()
    db.refresh(appointment)

    create_notification(db, appointment.patient.user_id, title, message, "reschedule_response")
    return appointment


def cancel_by_patient(db: Session, patient: Patient, appointment_id: int) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.patient_id == patient.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status not in ACTIVE_STATUSES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This appointment can no longer be cancelled.")

    appointment.status = AppointmentStatus.CANCELLED
    db.commit()
    db.refresh(appointment)
    create_notification(
        db, appointment.doctor.user_id, "Appointment Cancelled",
        f"{patient.full_name} cancelled their appointment on {appointment.appointment_date}.",
        "appointment_cancelled",
    )
    return appointment


def cancel_by_doctor(db: Session, doctor: Doctor, appointment_id: int) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status not in ACTIVE_STATUSES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This appointment can no longer be cancelled.")

    appointment.status = AppointmentStatus.CANCELLED
    db.commit()
    db.refresh(appointment)
    create_notification(
        db, appointment.patient.user_id, "Appointment Cancelled",
        f"Dr. {doctor.full_name} cancelled your appointment on {appointment.appointment_date}.",
        "appointment_cancelled",
    )
    return appointment


def mark_completed(db: Session, doctor: Doctor, appointment_id: int) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status != AppointmentStatus.CONFIRMED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only confirmed appointments can be marked completed.")
    appointment.status = AppointmentStatus.COMPLETED
    db.commit()
    db.refresh(appointment)
    return appointment


def mark_no_show(db: Session, doctor: Doctor, appointment_id: int) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status != AppointmentStatus.CONFIRMED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only confirmed appointments can be marked no-show.")
    appointment.status = AppointmentStatus.NO_SHOW
    db.commit()
    db.refresh(appointment)
    return appointment