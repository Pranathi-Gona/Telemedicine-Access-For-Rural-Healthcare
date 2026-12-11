from datetime import datetime, date as date_type
from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import get_current_user, require_role
from app.models.user import User
from app.schemas.doctor import DoctorProfileUpdateRequest, AvailabilityCreateRequest
from app.services import doctor_service

router = APIRouter(prefix="/api/doctors", tags=["doctors"])


def _doctor_to_dict(doctor):
    return {
        "id": doctor.id,
        "full_name": doctor.full_name,
        "specialization": doctor.specialization,
        "qualification": doctor.qualification,
        "experience_years": doctor.experience_years,
        "languages": doctor.languages,
        "consultation_fee": float(doctor.consultation_fee) if doctor.consultation_fee else None,
        "bio": doctor.bio,
        "verification_status": doctor.verification_status.value,
        "clinic_name": doctor.clinic_name,
        "clinic_address": doctor.clinic_address,
        "latitude": float(doctor.latitude) if doctor.latitude is not None else None,
        "longitude": float(doctor.longitude) if doctor.longitude is not None else None,
    }


@router.get("")
def search_doctors(
    specialization: Optional[str] = Query(None),
    language: Optional[str] = Query(None),
    name: Optional[str] = Query(None),
    max_fee: Optional[float] = Query(None, ge=0),
    has_availability: bool = Query(False),
    lat: Optional[float] = Query(None, ge=-90, le=90),
    lng: Optional[float] = Query(None, ge=-180, le=180),
    radius_km: Optional[float] = Query(None, gt=0, le=500),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    pairs, excluded = doctor_service.search_doctors(
        db, specialization, language, name, max_fee, has_availability, lat, lng, radius_km
    )
    data = []
    for d, distance in pairs:
        item = _doctor_to_dict(d)
        item["distance_km"] = distance
        item["has_availability"] = len(d.availability) > 0
        data.append(item)
    return {
        "success": True,
        "message": f"{len(data)} doctor(s) found.",
        "data": data,
        "meta": {"excluded_without_location": excluded},
    }


@router.get("/me")
def get_my_profile(current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    return {"success": True, "message": "Profile", "data": _doctor_to_dict(doctor)}


@router.put("/me")
def update_my_profile(
    payload: DoctorProfileUpdateRequest,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor_service.update_doctor_profile(db, current_user, payload)
    return {"success": True, "message": "Profile updated.", "data": None}


@router.get("/me/availability")
def get_my_availability(current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    slots = doctor_service.list_my_availability(db, doctor)
    data = [
        {
            "id": s.id,
            "day_of_week": s.day_of_week,
            "start_time": s.start_time.strftime("%H:%M"),
            "end_time": s.end_time.strftime("%H:%M"),
            "slot_duration_minutes": s.slot_duration_minutes,
        }
        for s in slots
    ]
    return {"success": True, "message": f"{len(data)} slot(s).", "data": data}


@router.post("/me/availability")
def add_availability(
    payload: AvailabilityCreateRequest,
    current_user: User = Depends(require_role("doctor")),
    db: Session = Depends(get_db),
):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    try:
        start = datetime.strptime(payload.start_time, "%H:%M").time()
        end = datetime.strptime(payload.end_time, "%H:%M").time()
    except ValueError:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Times must be in HH:MM format.")
    if end <= start:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "End time must be after start time.")

    slot = doctor_service.add_availability_slot(db, doctor, payload.day_of_week, start, end, payload.slot_duration_minutes)
    return {"success": True, "message": "Availability added.", "data": {"id": slot.id}}


@router.delete("/me/availability/{slot_id}")
def delete_availability(slot_id: int, current_user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = doctor_service.get_doctor_by_user(db, current_user)
    doctor_service.delete_availability_slot(db, doctor, slot_id)
    return {"success": True, "message": "Availability removed.", "data": None}


@router.get("")
def search_doctors(
    specialization: Optional[str] = Query(None),
    language: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    doctors = doctor_service.search_doctors(db, specialization, language)
    data = [
        {
            "id": d.id,
            "full_name": d.full_name,
            "specialization": d.specialization,
            "qualification": d.qualification,
            "experience_years": d.experience_years,
            "languages": d.languages,
            "consultation_fee": float(d.consultation_fee) if d.consultation_fee else None,
        }
        for d in doctors
    ]
    return {"success": True, "message": f"{len(data)} doctor(s) found.", "data": data}


@router.get("/{doctor_id}/slots")
def get_doctor_slots(
    doctor_id: int,
    date: date_type = Query(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    doctor = doctor_service.get_doctor_detail(db, doctor_id)
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor not found.")
    slots = doctor_service.get_available_slots(db, doctor, date)
    return {"success": True, "message": f"{len(slots)} slot(s) available.", "data": slots}


@router.get("/{doctor_id}")
def get_doctor(doctor_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    doctor = doctor_service.get_doctor_detail(db, doctor_id)
    if not doctor:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Doctor not found.")
    data = _doctor_to_dict(doctor)
    data["availability"] = [
        {
            "day_of_week": a.day_of_week,
            "start_time": a.start_time.strftime("%H:%M"),
            "end_time": a.end_time.strftime("%H:%M"),
            "slot_duration_minutes": a.slot_duration_minutes,
        }
        for a in doctor.availability
    ]
    return {"success": True, "message": "Doctor profile", "data": data}