from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Union, Literal
from datetime import datetime, date
from enum import Enum
from enum import Enum as PyEnum


# ===================== Enums =====================

class MilestoneStatus(str, Enum):
    pending = "pending"
    approved = "approved"
    changes = "changes"
    rejected = "rejected"
    paid = "paid"

class ProposalStatus(str, Enum):
    applied = "applied"
    submitted = "submitted"
    detailed_requested= "detailed_requested"
    detailed_submitted = "detailed_submitted"
    shortlisted = "shortlisted"
    negotiation = "negotiation"
    hired = "hired"
    rejected = "rejected"
    accepted = "accepted"


# ===================== Milestone Schemas =====================

class MilestoneBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    amount: float = Field(..., gt=0)
    due_date: Optional[date] = None
    status: Optional[MilestoneStatus] = MilestoneStatus.pending


class MilestoneUpdateSchema(MilestoneBase):
    pass


# milstone create 

class ProposalMilestoneCreate(BaseModel):
    name: str
    description: Optional[str] = None
    proposal_id: int
    amount: float
    due_date: Optional[date] = None
    status: Optional[str] = "pending"

    

class Milestone(MilestoneBase):
    id: int
    proposal_id: int

    class Config:
        from_attributes = True

class MilestoneResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    amount: float
    due_date: Optional[date]
    status: MilestoneStatus
    comments: Optional[str]

    class Config:
        from_attributes = True



class MilestoneUpdate(BaseModel):
    id: int
    name: str
    description: Optional[str]
    amount: float
    due_date: Optional[date]
    status: MilestoneStatus


class MilestoneCreate(BaseModel):
    name: str
    description: str
    amount: float
    due_date: date
    status: Optional[str] = "pending"


class MilestoneStatusUpdate(BaseModel):
    status: str
    comments: Optional[str] = None

# ===================== Proposal Schemas =====================

class ProposalBase(BaseModel):
    content: str
    status: Literal["Applied"] = "Applied" 
    cost: Optional[float] = None
    timeline: Optional[str] = None



class ProposalOut(ProposalBase):
    id: int
    project_id: int
    created_by: int
    updated_by: Optional[int]
    created_at: datetime
    updated_at: datetime
    milestones: List[Milestone] = []

    class Config:
        from_attributes = True


# ===================== Proposal Detail View =====================

class ProposalDetailResponse(BaseModel):
    proposal_id: int
    project_id: int
    project_name: str
    commission_model: str
    tech_stack: Optional[List[str]]
    min_budget: Optional[float] = None
    max_budget: Optional[float] = None
    project_type: Optional[str] = None
    timeline: Optional[str] = None 
    region: Optional[str] = None
    project_status: str
    project_description: Optional[str]
    project_created_by: int
    project_created_at: datetime

    proposal_status: str
    proposal_content: str
    cost: Optional[float] = None

    company_name: str
    agency_name: str

    id: Optional[int] = None
    status: Optional[str] = None
    content: Optional[str] = None
    created_by: Optional[int] = None
    updated_by: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    message: Optional[str] = None

    milestones: Optional[List[MilestoneResponse]] = None  

    class Config:
        from_attributes = True

# ===================== List Response View =====================

class ProposalsResponse(BaseModel):
    proposal_id: int
    project_id: int
    project_name: str
    commission_model: Optional[str] = None
    # commission_model: str
    tech_stack: Optional[List[str]] = None
    min_budget: Optional[float] = None
    max_budget: Optional[float] = None
    project_type: Optional[str] = None
    timeline: Optional[str] = None 
    project_status: str
    project_description: Optional[str] = None
    region: Optional[str] = None
    project_created_by: int
    project_created_at: datetime

    proposal_status: str
    proposal_content: str
    cost: Optional[float] = Field(default=None)

    company_name: str
    agency_name: str

    id: Optional[int] = None
    status: Optional[str] = None
    content: Optional[str] = None
    created_by: Optional[int] = None
    updated_by: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    message: Optional[str] = None

    class Config:
        from_attributes = True


# ===================== Update Schema =====================

class ProposalUpdateRequest(BaseModel):
    content: Optional[str] = None
    project_id: Optional[int] = None
    status: Optional[str] = None
    cost: Optional[Union[float, str]] = None
    timeline: Optional[Union[str, int]] = None
    milestones: Optional[List[MilestoneCreate]] = None

    @validator('cost', pre=True)
    def parse_cost(cls, v):
        if v is None or v == '':
            return None
        try:
            return float(v)
        except (ValueError, TypeError):
            raise ValueError("Cost must be a number")

    @validator('timeline', pre=True)
    def parse_timeline(cls, v):
        if v is None:
            return None
        return str(v)  # Convert to string

    @validator('status')
    def validate_status(cls, v):
        if v is None:
            return None
        allowed_statuses = [
            "sent", "submitted", "detailed_submitted", 
            "shortlisted", "negotiation", "hired", 
            "rejected", "accepted"
        ]
        if v.lower() not in allowed_statuses:
            raise ValueError(f"Status must be one of: {allowed_statuses}")
        return v.lower()