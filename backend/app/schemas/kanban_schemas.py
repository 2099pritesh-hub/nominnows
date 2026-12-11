from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class KanbanColumnBase(BaseModel):
    column_name: str
    is_active: Optional[bool] = True



# for creating column
class KanbanColumnCreate(BaseModel):
    column_name: str


# ---------------------------------------------fetch clumns based on project -------------------------------------------------------------------
class KanbanColumnOut(BaseModel):
    id: int
    column_name: str
    project_id: int
    position: int 
    created_at: datetime | None
    updated_at: datetime | None

    class Config:
        orm_mode = True

class KanbanColumnListResponse(BaseModel):
    status: int
    columns: List[KanbanColumnOut]




# ---------------------------------------------update columns  -------------------------------------------------------------------
class KanbanColumnUpdate(BaseModel):
    column_name: str

    class Config:
        orm_mode = True
# ---------------------------------------------------------------------------------------------------------------------------------------------
class ColumnPositionUpdate(BaseModel):
    id: int
    position: int