from pydantic import BaseModel, EmailStr, HttpUrl, Field, validator
from typing import Optional, Dict, Union
from datetime import datetime

# --- Pydantic Schemas ---


class SocialLinks(BaseModel):
    linkedin: Optional[HttpUrl] = None
    twitter: Optional[HttpUrl] = None
    facebook: Optional[HttpUrl] = None

class CompanyProfileUpdate(BaseModel):
    company_name: Optional[str] = None
    industry: Optional[str] = None
    company_size: Optional[str] = None
    founded_year: Optional[str] = Field(default=None)
    contact_person: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    website: Optional[str] = None 
    location: Optional[str] = None
    description: Optional[str] = None
    social_links: Optional[Dict[str, str]] = None 
    verified: Optional[bool] = None
    subscription_plan: Optional[str] = None
    logo_url: Optional[str] = None




class CompanyProfileOut(BaseModel):
    id: int
    user_id: int
    company_name: str
    industry: Optional[str] = None
    company_size: Optional[str] = None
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
    subscription_plan: str
    created_at: datetime
    updated_at: Optional[datetime]
    is_active: bool = True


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



class CompanyStatsResponse(BaseModel):
    project_count: int
    proposal_count: int
    total_amount_paid: int
    completed_projects: int   # <-- plural, matches return dict

    class Config:
        from_attributes = True