from typing import List
from pydantic import BaseModel


class SymptomAssessmentRequest(BaseModel):
    symptoms: List[str]