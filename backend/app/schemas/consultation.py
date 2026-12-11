from typing import Optional
from pydantic import BaseModel


class ConsultationNotesRequest(BaseModel):
    symptoms: Optional[str] = None
    observations: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    follow_up: Optional[str] = None
    additional_notes: Optional[str] = None