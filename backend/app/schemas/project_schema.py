
from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime


class ProjectBriefRequest(BaseModel):
    brief: str





class ProjectBase(BaseModel):
    project_name: str
    techStack: Any  
    min_budget: float
    max_budget: float
    project_type: str
    timeline: str
    status: str
    region: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = True
    agency_id: Optional[int] = None


# Schema for creating a new project
class ProjectCreate(ProjectBase):
    created_by: int


# Schema for updating an existing project
class ProjectUpdate(ProjectBase):
    updated_by: Optional[int] = None


# Schema for response
class ProjectOut(ProjectBase):
    id: int
    created_by: int
    updated_by: Optional[int] = None
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        orm_mode = True


# schema for updated project status
class ProjectStatusUpdate(BaseModel):
    status: str




class ProjectStatusUpdateResponse(BaseModel):
    message: str


