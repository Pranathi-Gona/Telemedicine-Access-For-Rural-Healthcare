from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.consultation import Consultation, ConsultationStatus, ConsultationNote
from app.models.appointment import Appointment, AppointmentStatus
from app.models.doctor import Doctor


def get_or_create_consultation(db: Session, appointment: Appointment) -> Consultation:
    if appointment.consultation:
        return appointment.consultation
    consultation = Consultation(
        appointment_id=appointment.id,
        jitsi_room_name=f"telemedicine-nabha-appointment-{appointment.id}",
        status=ConsultationStatus.NOT_STARTED,
    )
    db.add(consultation)
    db.flush()
    return consultation


def get_join_info(db: Session, current_user, appointment_id: int) -> dict:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")

    is_patient = current_user.role.value == "patient" and appointment.patient.user_id == current_user.id
    is_doctor = current_user.role.value == "doctor" and appointment.doctor.user_id == current_user.id
    if not (is_patient or is_doctor):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You are not a participant on this appointment.")

    if appointment.status != AppointmentStatus.CONFIRMED:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This consultation is not currently joinable.")

    consultation = get_or_create_consultation(db, appointment)
    if consultation.status == ConsultationStatus.NOT_STARTED:
        consultation.status = ConsultationStatus.IN_PROGRESS
        consultation.started_at = datetime.utcnow()
    db.commit()
    db.refresh(consultation)

    other_name = appointment.doctor.full_name if is_patient else appointment.patient.full_name

    return {
        "room_name": consultation.jitsi_room_name,
        "is_moderator": is_doctor,
        "other_participant_name": other_name,
    }


def end_consultation(db: Session, doctor: Doctor, appointment_id: int) -> Consultation:
    appointment = (
        db.query(Appointment)
        .filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id)
        .first()
    )
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if not appointment.consultation:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This consultation hasn't started yet.")

    consultation = appointment.consultation
    consultation.status = ConsultationStatus.COMPLETED
    consultation.ended_at = datetime.utcnow()
    appointment.status = AppointmentStatus.COMPLETED
    db.commit()
    db.refresh(consultation)
    return consultation


def _get_doctor_appointment(db: Session, doctor: Doctor, appointment_id: int) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    return appointment


def save_notes(db: Session, doctor: Doctor, appointment_id: int, payload) -> None:
    appointment = _get_doctor_appointment(db, doctor, appointment_id)
    consultation = get_or_create_consultation(db, appointment)
    note = consultation.notes
    if not note:
        note = ConsultationNote(consultation_id=consultation.id)
        db.add(note)
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(note, field, value)
    db.commit()


def get_notes(db: Session, doctor: Doctor, appointment_id: int):
    appointment = _get_doctor_appointment(db, doctor, appointment_id)
    if not appointment.consultation or not appointment.consultation.notes:
        return None
    n = appointment.consultation.notes
    return {
        "symptoms": n.symptoms,
        "observations": n.observations,
        "diagnosis": n.diagnosis,
        "treatment": n.treatment,
        "follow_up": n.follow_up,
        "additional_notes": n.additional_notes,
    }