from pydantic import BaseModel, EmailStr, HttpUrl, Field, validator
from typing import Optional, Dict, Union
from datetime import datetime


class AdminStatsResponse(BaseModel):
    total_user: int
    active_project: int
    delivered_project: int
    hired_project: int
    proposal_count: int
    hired_proposal: int
    total_revenue: int
    active_agencies: int 
    active_companies: int

    class Config:
        from_attributes = True