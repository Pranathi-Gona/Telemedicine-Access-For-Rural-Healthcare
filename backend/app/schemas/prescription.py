from typing import List, Optional
from pydantic import BaseModel


class PrescriptionItemCreate(BaseModel):
    medicine_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    instructions: Optional[str] = None


class PrescriptionCreateRequest(BaseModel):
    diagnosis: Optional[str] = None
    instructions: Optional[str] = None
    follow_up: Optional[str] = None
    items: List[PrescriptionItemCreate] = []