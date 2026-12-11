from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Shared base fields
class MessageBase(BaseModel):
    sender_id: int
    receiver_id: int
    message: str


# Schema for creating a new message
class MessageCreate(BaseModel):
    receiver_id: int
    message: str
    temp_id_from_client: Optional[str] = None 


# Schema for reading message data from the database
class MessageRead(MessageBase):
    id: int
    timestamp: datetime

    class Config:
        orm_mode = True


class UserRead(BaseModel):
    id: int
    user_name: str  # ✅ correct field name

    class Config:
        orm_mode = True



class MessageOut(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    message: str
    timestamp: datetime

    class Config:
        orm_mode = True
