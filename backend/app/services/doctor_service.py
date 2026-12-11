from datetime import datetime, timedelta, date as date_type
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from app.utils.geo import haversine_km
from app.models.doctor import Doctor, DoctorAvailability, VerificationStatus
from app.models.appointment import Appointment, AppointmentStatus
from app.models.user import User


def search_doctors(
    db: Session,
    specialization: Optional[str] = None,
    language: Optional[str] = None,
    name: Optional[str] = None,
    max_fee: Optional[float] = None,
    has_availability: bool = False,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius_km: Optional[float] = None,
):
    """Returns (list of (doctor, distance_km_or_None), excluded_without_location_count)."""
    query = db.query(Doctor).filter(Doctor.verification_status == VerificationStatus.VERIFIED)
    if specialization:
        query = query.filter(Doctor.specialization.ilike(f"%{specialization}%"))
    if language:
        query = query.filter(Doctor.languages.ilike(f"%{language}%"))
    if name:
        query = query.filter(Doctor.full_name.ilike(f"%{name}%"))
    if max_fee is not None:
        query = query.filter(Doctor.consultation_fee <= max_fee)  # doctors with no fee set are not matched
    if has_availability:
        query = query.filter(Doctor.availability.any())

    doctors = query.order_by(Doctor.full_name).all()

    have_origin = lat is not None and lng is not None
    pairs = []
    excluded_without_location = 0
    for d in doctors:
        distance = None
        if have_origin and d.latitude is not None and d.longitude is not None:
            distance = round(haversine_km(lat, lng, float(d.latitude), float(d.longitude)), 1)

        if have_origin and radius_km is not None:
            if distance is None:
                excluded_without_location += 1
                continue
            if distance > radius_km:
                continue
        pairs.append((d, distance))

    if have_origin:
        # Doctors with a known distance first (nearest first); the rest stay visible after them.
        pairs.sort(key=lambda p: (p[1] is None, p[1] if p[1] is not None else 0, p[0].full_name))

    return pairs, excluded_without_location


def get_doctor_detail(db: Session, doctor_id: int) -> Optional[Doctor]:
    return (
        db.query(Doctor)
        .filter(Doctor.id == doctor_id, Doctor.verification_status == VerificationStatus.VERIFIED)
        .first()
    )


def get_doctor_by_user(db: Session, user: User) -> Doctor:
    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor profile not found.")
    return doctor


def update_doctor_profile(db: Session, user: User, payload) -> Doctor:
    doctor = get_doctor_by_user(db, user)
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(doctor, field, value)
    db.commit()
    db.refresh(doctor)
    return doctor


def list_my_availability(db: Session, doctor: Doctor):
    return (
        db.query(DoctorAvailability)
        .filter(DoctorAvailability.doctor_id == doctor.id)
        .order_by(DoctorAvailability.day_of_week)
        .all()
    )


def add_availability_slot(db: Session, doctor: Doctor, day_of_week: int, start_time, end_time, slot_duration_minutes: int) -> DoctorAvailability:
    slot = DoctorAvailability(
        doctor_id=doctor.id, day_of_week=day_of_week, start_time=start_time,
        end_time=end_time, slot_duration_minutes=slot_duration_minutes,
    )
    db.add(slot)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "You already have an availability slot starting at that time on that day.")
    db.refresh(slot)
    return slot


def delete_availability_slot(db: Session, doctor: Doctor, slot_id: int):
    slot = (
        db.query(DoctorAvailability)
        .filter(DoctorAvailability.id == slot_id, DoctorAvailability.doctor_id == doctor.id)
        .first()
    )
    if not slot:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Availability slot not found.")
    db.delete(slot)
    db.commit()


def get_available_slots(db: Session, doctor: Doctor, target_date: date_type) -> List[str]:
    """Generates bookable HH:MM slots for a doctor on a given date, from their
    weekly availability, minus anything already actively booked, minus past times today."""
    weekday = target_date.weekday()  # Monday=0 ... Sunday=6, matches DoctorAvailability.day_of_week

    availability = (
        db.query(DoctorAvailability)
        .filter(DoctorAvailability.doctor_id == doctor.id, DoctorAvailability.day_of_week == weekday)
        .all()
    )
    if not availability:
        return []

    booked_rows = (
        db.query(Appointment.appointment_time)
        .filter(
            Appointment.doctor_id == doctor.id,
            Appointment.appointment_date == target_date,
            Appointment.status.in_([
                AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED, AppointmentStatus.RESCHEDULE_REQUESTED,
            ]),
        )
        .all()
    )
    booked_times = {t for (t,) in booked_rows}

    now = datetime.now()
    slots = []
    for block in availability:
        current = datetime.combine(target_date, block.start_time)
        end = datetime.combine(target_date, block.end_time)
        step = timedelta(minutes=block.slot_duration_minutes)
        while current + step <= end:
            if current.time() not in booked_times and current > now:
                slots.append(current.time().strftime("%H:%M"))
            current += step
    return slots