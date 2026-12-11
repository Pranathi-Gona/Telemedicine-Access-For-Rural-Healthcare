from typing import Optional
from pydantic import BaseModel, Field


class DoctorProfileUpdateRequest(BaseModel):
    bio: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    languages: Optional[str] = None
    consultation_fee: Optional[float] = None
    clinic_name: Optional[str] = Field(default=None, max_length=150)
    clinic_address: Optional[str] = Field(default=None, max_length=255)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)


class AvailabilityCreateRequest(BaseModel):
    day_of_week: int = Field(ge=0, le=6)  # 0=Monday ... 6=Sunday
    start_time: str  # "HH:MM"
    end_time: str    # "HH:MM"
    slot_duration_minutes: int = 30