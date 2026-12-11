# File: app/utils/websocket_connection_manager.py
from fastapi import WebSocket
from fastapi.websockets import WebSocketState
from typing import Dict, Optional
import logging

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}

    async def connect(self, user_id: int, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[user_id] = websocket
        print(f"[WebSocket] User {user_id} connected")

    def disconnect(self, user_id: int):
        if user_id in self.active_connections:
            del self.active_connections[user_id]
            print(f"[WebSocket] User {user_id} disconnected")

    async def send_text_to_user(self, user_id: int, message: str):
        websocket = self.active_connections.get(user_id)
        if websocket:
            try:
                await websocket.send_text(message)
                print(f"[WebSocket] Sent text to {user_id}: {message}")
            except Exception as e:
                print(f"[WebSocket] Error sending text to {user_id}: {e}")

    async def send_json_to_user(self, user_id: int, data: dict):
        websocket = self.active_connections.get(user_id)
        if websocket and not websocket.client_state == WebSocketState.DISCONNECTED:
            try:
                await websocket.send_json(data)
                print(f"[WebSocket] Sent JSON to {user_id}: {data}")
            except Exception as e:
                print(f"[WebSocket] Error sending JSON to {user_id}: {e}")
                self.disconnect(user_id)

    async def broadcast_text(self, message: str):
        for user_id, websocket in self.active_connections.items():
            try:
                await websocket.send_text(message)
                print(f"[WebSocket] Broadcasted text to {user_id}")
            except Exception as e:
                print(f"[WebSocket] Error broadcasting to {user_id}: {e}")

    async def broadcast_json(self, data: dict):
        for user_id, websocket in self.active_connections.items():
            try:
                await websocket.send_json(data)
                print(f"[WebSocket] Broadcasted JSON to {user_id}")
            except Exception as e:
                print(f"[WebSocket] Error broadcasting JSON to {user_id}: {e}")


# ✅ Global instance
connection_manager = ConnectionManager()
