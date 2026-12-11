from sqlalchemy import Column, Integer, String, BigInteger, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship

from app.database.database import Base


class MedicalRecord(Base):
    __tablename__ = "medical_records"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id", ondelete="CASCADE"), nullable=False)
    uploaded_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)  # never a public URL
    file_type = Column(String(50), nullable=False)    # e.g. application/pdf
    file_size_bytes = Column(BigInteger, nullable=False)
    record_type = Column(String(100), nullable=True)  # e.g. "lab_report", "scan"

    uploaded_at = Column(DateTime, server_default=func.now())

    patient = relationship("Patient", back_populates="medical_records")