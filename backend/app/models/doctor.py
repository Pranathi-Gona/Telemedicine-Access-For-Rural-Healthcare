import enum
from sqlalchemy import (
    Column, Integer, String, Text, Numeric, Enum, ForeignKey, DateTime,
    Time, SmallInteger, func, UniqueConstraint
)
from sqlalchemy.orm import relationship

from app.database.database import Base


class VerificationStatus(str, enum.Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    full_name = Column(String(150), nullable=False)
    specialization = Column(String(100), nullable=False, index=True)
    qualification = Column(String(150), nullable=True)
    experience_years = Column(SmallInteger, nullable=True)
    languages = Column(String(150), nullable=True)  # comma-separated, e.g. "en,hi,pa"
    consultation_fee = Column(Numeric(8, 2), nullable=True)
    bio = Column(Text, nullable=True)
    profile_image_path = Column(String(255), nullable=True)
    verification_status = Column(Enum(VerificationStatus), nullable=False, default=VerificationStatus.PENDING)

    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="doctor_profile")
    availability = relationship("DoctorAvailability", back_populates="doctor", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="doctor")
    prescriptions = relationship("Prescription", back_populates="doctor")
    reviews = relationship("Review", back_populates="doctor")
    clinic_name = Column(String(150), nullable=True)
    clinic_address = Column(String(255), nullable=True)
    latitude = Column(Numeric(9, 6), nullable=True)
    longitude = Column(Numeric(9, 6), nullable=True)


class DoctorAvailability(Base):
    __tablename__ = "doctor_availability"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id", ondelete="CASCADE"), nullable=False)

    # 0=Monday ... 6=Sunday, keeps this simple and locale-independent
    day_of_week = Column(SmallInteger, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    slot_duration_minutes = Column(SmallInteger, nullable=False, default=30)

    doctor = relationship("Doctor", back_populates="availability")

    __table_args__ = (
        UniqueConstraint("doctor_id", "day_of_week", "start_time", name="uq_doctor_day_start"),
    )