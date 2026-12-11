from sqlalchemy import Column, Integer, Text, String, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship

from app.database.database import Base


class AIAssessment(Base):
    __tablename__ = "ai_assessments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id", ondelete="CASCADE"), nullable=False)
    appointment_id = Column(Integer, ForeignKey("appointments.id", ondelete="SET NULL"), nullable=True)

    symptoms_input = Column(Text, nullable=False)
    predicted_category = Column(String(150), nullable=True)
    suggested_specialty = Column(String(100), nullable=True)
    risk_indication = Column(String(50), nullable=True)  # e.g. "low", "moderate", "seek_care_soon"

    created_at = Column(DateTime, server_default=func.now())

    patient = relationship("Patient", back_populates="ai_assessments")