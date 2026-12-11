from typing import Literal
from pydantic import BaseModel


class UserStatusUpdateRequest(BaseModel):
    status: Literal["active", "suspended"]