import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Request, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.models.user_models import User
from app.core.database import get_db
from app.services.auth_service import get_authenticated_user
from app.models.message_models import Message
from app.schemas.message_schemas import MessageBase, MessageCreate, MessageRead, UserRead, MessageOut
from app.services.message_service import get_user_list_for_chat, send_message_service, get_messages_service, mark_messages_as_read_service
from app.utils.websocket_manager import connection_manager
from app.utils.jwt_token import decode_access_token

router = APIRouter()


# -------------------- HTTP ROUTES --------------------

@router.get("/message/user-list", response_model=List[UserRead])
async def get_chat_user_list_route(db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    return await get_user_list_for_chat(db, current_user)


@router.post("/message/send")
async def send_message_route(data: MessageCreate,db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    print("DATA RECEIVED:", data.dict())
    message_record = await send_message_service(data, db, current_user)

    # Print for debugging
    print('message_record ==<<>>', message_record)


    message_data = message_record["data"] 

    # Send real-time WebSocket update to receiver
    await connection_manager.send_json_to_user(
        message_data["receiver_id"],
        {
            "id": message_data["id"],
            "sender_id": message_data["sender_id"],
            "receiver_id": message_data["receiver_id"],
            "message": message_data["message"],
            "created_at": str(message_data["created_at"]),
            "temp_id_from_client": data.temp_id_from_client,
        }
    )

    return message_record




@router.get("/message/get")
async def get_received_message_routes( receiver_id: int = Query(...), db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    return await get_messages_service(receiver_id, db, current_user)


# -------------------- WEBSOCKET ROUTE --------------------

@router.websocket("/ws")
async def websocket_endpoint( websocket: WebSocket, token: str = Query(...), user_id: int = Query(...)):
    payload = decode_access_token(token)
    if not payload or payload.get("sub") != str(user_id):
        await websocket.close(code=1008)  
        return

    await connection_manager.connect(user_id, websocket)
    print(f"WebSocket connected for user {user_id}")

    try:
        while True:
            try:
                # Add ping/pong to keep connection alive
                data = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
                print(f"[WS] Received from {user_id}:", data)
            except asyncio.TimeoutError:
                # Send ping to keep connection alive
                await websocket.send_json({"type": "ping"})
    except WebSocketDisconnect as e:
        connection_manager.disconnect(user_id)
        print(f"WebSocket disconnected for user {user_id}: {e}")
    except Exception as e:
        print(f"WebSocket error for user {user_id}: {e}")
        connection_manager.disconnect(user_id)
        await websocket.close()



@router.post("/message/mark-read/{user_id}")
async def mark_messages_read(user_id: int,db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    return await mark_messages_as_read_service(user_id, db, current_user)
