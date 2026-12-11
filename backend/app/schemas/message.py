from pydantic import BaseModel


class MessageCreateRequest(BaseModel):
    message_text: str