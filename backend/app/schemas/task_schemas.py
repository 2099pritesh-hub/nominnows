from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.schemas.user_schemas import UserResponse


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None
    priority: Optional[str] = None  
    due_date: Optional[datetime] = None
    assignee: Optional[str] = None
    tags: Optional[List[str]] = []
    
    column_id: int
    project_id: int

    class Config:
        orm_mode = True



class KanbanColumnOut(BaseModel):
    column_name: str

    class Config:
        from_attributes = True

#  fetch basic task 
class TaskBasicOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None
    assignee: Optional[str] = None
    tags: Optional[List[str]] = []
    status: Optional[str] = None  # manually assigned from column name
    project_id: int
    column_id: int

    class Config:
        from_attributes = True 



class TitleUpdate(BaseModel):
    title: str


class TaskStatusUpdate(BaseModel):
    status: str
    column_id: int


class TaskDescriptionUpdate(BaseModel):
    description: str




# reply schema for task comments
class Reply(BaseModel):
    id: int
    text: str
    user_name: str
    timestamp: datetime


class Comment(BaseModel):
    id: int
    text: str
    user_name: str
    timestamp: datetime
    replies: List[Reply] = []

    class Config:
        orm_mode = True


class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    priority: Optional[str]
    status: str
    due_date: Optional[datetime]
    assignee: Optional[str]
    tags: List[str] = []
    project_id: int
    column_id: int
    created_at: datetime
    updated_at: Optional[datetime]

    created_user: Optional[UserResponse]
    updated_user: Optional[UserResponse]
    comments: List[Comment] = []

    class Config:
        orm_mode = True


# for insert the Reply 
class ReplyRequest(BaseModel):
    reply_text: str



# for update the due date
class DueDatePayload(BaseModel):
    due_date: datetime



# for upfdate the task priority
class TaskPriorityUpdate(BaseModel):
    priority: str