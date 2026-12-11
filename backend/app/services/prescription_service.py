from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.appointment import Appointment, AppointmentStatus
from app.models.consultation import ConsultationStatus
from app.models.prescription import Prescription, PrescriptionItem
from app.models.doctor import Doctor
from app.schemas.prescription import PrescriptionCreateRequest
from app.services.notification_service import create_notification
from app.services.consultation_service import get_or_create_consultation


def _get_authorized_appointment(db: Session, doctor: Doctor, appointment_id: int) -> Appointment:
    appointment = (
        db.query(Appointment)
        .filter(Appointment.id == appointment_id, Appointment.doctor_id == doctor.id)
        .first()
    )
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    if appointment.status not in [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED]:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "A prescription can only be written for a confirmed or completed appointment.",
        )
    return appointment


def create_prescription(db: Session, doctor: Doctor, appointment_id: int, payload: PrescriptionCreateRequest) -> Prescription:
    appointment = _get_authorized_appointment(db, doctor, appointment_id)

    if appointment.consultation and appointment.consultation.prescription:
        raise HTTPException(status.HTTP_409_CONFLICT, "A prescription already exists for this appointment.")

    consultation = get_or_create_consultation(db, appointment)

    prescription = Prescription(
        consultation_id=consultation.id,
        patient_id=appointment.patient_id,
        doctor_id=doctor.id,
        diagnosis=payload.diagnosis,
        instructions=payload.instructions,
        follow_up=payload.follow_up,
    )
    db.add(prescription)
    db.flush()

    for item in payload.items:
        db.add(PrescriptionItem(
            prescription_id=prescription.id,
            medicine_name=item.medicine_name,
            dosage=item.dosage,
            frequency=item.frequency,
            duration=item.duration,
            instructions=item.instructions,
        ))

    if appointment.status != AppointmentStatus.COMPLETED:
        appointment.status = AppointmentStatus.COMPLETED
    consultation.status = ConsultationStatus.COMPLETED
    if not consultation.ended_at:
        consultation.ended_at = datetime.utcnow()

    db.commit()
    db.refresh(prescription)

    create_notification(
        db, appointment.patient.user_id, "Prescription Ready",
        f"Dr. {doctor.full_name} added a prescription for your appointment on {appointment.appointment_date}.",
        "prescription_created",
    )
    return prescription