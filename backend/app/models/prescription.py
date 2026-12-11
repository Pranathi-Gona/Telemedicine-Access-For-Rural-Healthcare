from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship

from app.database.database import Base


class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)
    consultation_id = Column(Integer, ForeignKey("consultations.id", ondelete="CASCADE"), unique=True, nullable=False)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)

    diagnosis = Column(Text, nullable=True)
    instructions = Column(Text, nullable=True)
    follow_up = Column(Text, nullable=True)

    created_at = Column(DateTime, server_default=func.now())

    consultation = relationship("Consultation", back_populates="prescription")
    patient = relationship("Patient", back_populates="prescriptions")
    doctor = relationship("Doctor", back_populates="prescriptions")
    items = relationship("PrescriptionItem", back_populates="prescription", cascade="all, delete-orphan")


class PrescriptionItem(Base):
    __tablename__ = "prescription_items"

    id = Column(Integer, primary_key=True, index=True)
    prescription_id = Column(Integer, ForeignKey("prescriptions.id", ondelete="CASCADE"), nullable=False)

    medicine_name = Column(String(150), nullable=False)
    dosage = Column(String(50), nullable=True)       # e.g. "500 mg"
    frequency = Column(String(50), nullable=True)     # e.g. "2 times daily"
    duration = Column(String(50), nullable=True)      # e.g. "5 days"
    instructions = Column(String(150), nullable=True) # e.g. "After food"

    prescription = relationship("Prescription", back_populates="items")