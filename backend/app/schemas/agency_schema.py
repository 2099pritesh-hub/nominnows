from pydantic import BaseModel, EmailStr, HttpUrl, Field, validator
from typing import Optional, Dict, Union
from datetime import datetime

class AgencyProfileBase(BaseModel):
    agency_name: str
    industry: Optional[str] = None
    agency_size: Optional[str] = None
    founded_year: Optional[str] = None
    contact_person: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    website: Optional[HttpUrl] = None
    location: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[HttpUrl] = None
    social_links: Optional[Dict[str, str]] = None  # e.g. { "linkedin": "url", "twitter": "url" }

class AgencyProfileCreate(AgencyProfileBase):
    user_id: int

class AgencyProfileUpdate(AgencyProfileBase):
    pass





class AgencyProfileOut(AgencyProfileBase):
    id: int
    plan_name: str
    user_id: int
    agency_name: str
    industry: Optional[str] = None
    agency_size: Optional[str] = None
    founded_year: Optional[str] = None
    contact_person: Optional[str] = None
    # Making email and phone_number non-optional as requested
    phone_number: str
    email: EmailStr
    website: Optional[HttpUrl] = None
    location: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[HttpUrl] = None
    social_links: Optional[Dict[str, str]] = None
    verified: Optional[bool] = False
    created_at: datetime
    updated_at: Optional[datetime]


    @validator('website', 'logo_url', pre=True)
    def convert_empty_strings_to_none(cls, v):
        if v == '':
            return None
        return v

    
    @validator('phone_number', pre=True)
    def convert_empty_string_phone_to_none(cls, v):
        if v == '':
            return None
        return v

    # Pydantic V2 equivalent of orm_mode = True
    class Config:
        from_attributes = True





# schemas validation for agency profile

class SocialLinks(BaseModel):
    linkedin: Optional[HttpUrl] = None
    twitter: Optional[HttpUrl] = None
    facebook: Optional[HttpUrl] = None


class AgencyProfileBase(BaseModel):
    agency_name: str = Field(..., min_length=1)
    industry: Optional[str] = None
    agency_size: Optional[str] = None
    founded_year: Optional[str] = Field(default=None)
    rating_score: Optional[float] = Field(default=0.0, ge=0.0, le=5.0)
    description: Optional[str] = None

    contact_person: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    website: Optional[HttpUrl] = None
    location: Optional[str] = None
    social_links: Optional[SocialLinks] = None

    verified: Optional[bool] = False
    logo_url: Optional[str] = None






class AgencyStatsResponse(BaseModel):
    project_count: int
    proposal_count: int
    total_amount_received: int
    completed_projects: int 

    class Config:
        from_attributes = True