from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session
from typing import Dict, List
from ..database import get_db
from ..models.models import ChatMessage

router = APIRouter(prefix="/api/chat", tags=["chat"])

# In-memory room connections (use Redis for production on AWS)
rooms: Dict[str, List[WebSocket]] = {}


@router.websocket("/ws/{room_id}")
async def chat_websocket(websocket: WebSocket, room_id: str):
    await websocket.accept()
    rooms.setdefault(room_id, []).append(websocket)
    try:
        while True:
            data = await websocket.receive_json()
            # Persist message
            db = next(get_db())
            msg = ChatMessage(sender_id=data["sender_id"], room_id=room_id, content=data["content"])
            db.add(msg)
            db.commit()
            # Broadcast to room
            for conn in rooms[room_id]:
                await conn.send_json({"sender_id": data["sender_id"], "content": data["content"]})
    except WebSocketDisconnect:
        rooms[room_id].remove(websocket)


@router.get("/history/{room_id}")
def get_chat_history(room_id: str, db: Session = Depends(get_db)):
    messages = db.query(ChatMessage).filter(ChatMessage.room_id == room_id).order_by(ChatMessage.created_at).all()
    return [{"sender_id": m.sender_id, "content": m.content, "created_at": str(m.created_at)} for m in messages]
