from datetime import date, time
from typing import Optional, Literal
from pydantic import BaseModel


class AppointmentCreateRequest(BaseModel):
    doctor_id: int
    appointment_date: date
    appointment_time: time
    reason: Optional[str] = None


class AppointmentStatusUpdateRequest(BaseModel):
    status: Literal["confirmed", "rejected"]


class RescheduleRequest(BaseModel):
    new_date: date
    new_time: time


class RescheduleResponseRequest(BaseModel):
    action: Literal["accept", "decline"]