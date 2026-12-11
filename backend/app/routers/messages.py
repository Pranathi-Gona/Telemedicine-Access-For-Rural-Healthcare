from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.schemas.message import MessageCreateRequest
from app.services import message_service

router = APIRouter(prefix="/api/messages", tags=["messages"])


@router.post("/appointment/{appointment_id}")
def send_message(
    appointment_id: int,
    payload: MessageCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    message = message_service.send_message(db, current_user, appointment_id, payload.message_text)
    return {"success": True, "message": "Message sent.", "data": {"id": message.id}}


@router.get("/appointment/{appointment_id}")
def get_messages(appointment_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    messages = message_service.list_messages(db, current_user, appointment_id)
    data = [
        {
            "id": m.id,
            "sender_user_id": m.sender_user_id,
            "message_text": m.message_text,
            "is_read": m.is_read,
            "created_at": m.created_at.isoformat(),
        }
        for m in messages
    ]
    return {"success": True, "message": f"{len(data)} message(s).", "data": data}