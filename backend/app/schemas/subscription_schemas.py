
from datetime import datetime
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict


# ---------------------------
#  Create Subscription Schema
# ---------------------------
class SubscriptionCreate(BaseModel):
    name: str  
    amount: int  
    # agency_id: int
    # customer_email: EmailStr
    # customer_name: Optional[str] = None
    # customer_address: Optional[str] = None


# ---------------------------
#  Subscription Response ORM
# ---------------------------
class SubscriptionResponse(BaseModel):
    id: int
    name: str
    amount: int
    start_date: datetime
    end_date: datetime
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True


# ------------------------------------------
#  Enhanced response for success page
# ------------------------------------------
class SubscriptionSuccessResponse(BaseModel):
    # Payment details
    amount: int               
    currency: str             
    payment_intent_id: str  
    session_id: str    
    user_id: int        

    # Subscription details
    subscription_data: Dict   

    # Customer details
    customer_data: Dict       

    class Config:
        orm_mode = True
