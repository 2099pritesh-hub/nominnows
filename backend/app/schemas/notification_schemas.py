# schemas/notification.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class NotificationBase(BaseModel):
    content: str
    project_id: Optional[int] = None
    proposal_id: Optional[int] = None

class NotificationCreate(NotificationBase):
    user_id: int

class NotificationRead(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        orm_mode = True
