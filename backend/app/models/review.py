from sqlalchemy import Column, Integer, Text, SmallInteger, ForeignKey, DateTime, func, CheckConstraint
from sqlalchemy.orm import relationship

from app.database.database import Base


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    consultation_id = Column(Integer, ForeignKey("consultations.id", ondelete="CASCADE"), unique=True, nullable=False)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)

    rating = Column(SmallInteger, nullable=False)
    review_text = Column(Text, nullable=True)

    created_at = Column(DateTime, server_default=func.now())

    consultation = relationship("Consultation", back_populates="review")
    patient = relationship("Patient", back_populates="reviews")
    doctor = relationship("Doctor", back_populates="reviews")

    __table_args__ = (
        CheckConstraint("rating >= 1 AND rating <= 5", name="ck_review_rating_range"),
    )