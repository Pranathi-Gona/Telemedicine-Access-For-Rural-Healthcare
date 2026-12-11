from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.appointment import Appointment, AppointmentStatus
from app.models.message import Message
from app.models.user import User
from app.services.notification_service import create_notification


def _authorize_participant(appointment: Appointment, user: User):
    is_patient = user.role.value == "patient" and appointment.patient.user_id == user.id
    is_doctor = user.role.value == "doctor" and appointment.doctor.user_id == user.id
    if not (is_patient or is_doctor):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You are not a participant on this appointment.")
    return is_patient, is_doctor


def send_message(db: Session, sender: User, appointment_id: int, text: str) -> Message:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    is_patient, is_doctor = _authorize_participant(appointment, sender)
    if appointment.status not in [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Chat is only available for confirmed or completed appointments.")

    receiver_user_id = appointment.doctor.user_id if is_patient else appointment.patient.user_id

    message = Message(
        appointment_id=appointment.id,
        sender_user_id=sender.id,
        receiver_user_id=receiver_user_id,
        message_text=text,
    )
    db.add(message)
    db.commit()
    db.refresh(message)

    sender_label = appointment.patient.full_name if is_patient else f"Dr. {appointment.doctor.full_name}"
    create_notification(db, receiver_user_id, "New Message", f"{sender_label} sent you a message.", "new_message")
    return message


def list_messages(db: Session, current_user: User, appointment_id: int):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Appointment not found.")
    _authorize_participant(appointment, current_user)

    messages = (
        db.query(Message)
        .filter(Message.appointment_id == appointment_id)
        .order_by(Message.created_at.asc())
        .all()
    )

    unread_ids = [m.id for m in messages if m.receiver_user_id == current_user.id and not m.is_read]
    if unread_ids:
        db.query(Message).filter(Message.id.in_(unread_ids)).update({Message.is_read: True}, synchronize_session=False)
        db.commit()

    return messages