import enum
from sqlalchemy import Column, Integer, String, Text, Enum, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship

from app.database.database import Base


class ConsultationStatus(str, enum.Enum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey("appointments.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Opaque room name only — no names or medical info, per Phase 0's Jitsi architecture.
    jitsi_room_name = Column(String(100), unique=True, nullable=False)
    status = Column(Enum(ConsultationStatus), nullable=False, default=ConsultationStatus.NOT_STARTED)
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, server_default=func.now())

    appointment = relationship("Appointment", back_populates="consultation")
    notes = relationship("ConsultationNote", back_populates="consultation", uselist=False, cascade="all, delete-orphan")
    prescription = relationship("Prescription", back_populates="consultation", uselist=False, cascade="all, delete-orphan")
    review = relationship("Review", back_populates="consultation", uselist=False, cascade="all, delete-orphan")


class ConsultationNote(Base):
    __tablename__ = "consultation_notes"

    id = Column(Integer, primary_key=True, index=True)
    consultation_id = Column(Integer, ForeignKey("consultations.id", ondelete="CASCADE"), unique=True, nullable=False)

    symptoms = Column(Text, nullable=True)
    observations = Column(Text, nullable=True)
    diagnosis = Column(Text, nullable=True)
    treatment = Column(Text, nullable=True)
    follow_up = Column(Text, nullable=True)
    additional_notes = Column(Text, nullable=True)

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    consultation = relationship("Consultation", back_populates="notes")