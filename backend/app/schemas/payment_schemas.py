from pydantic import BaseModel, Field
from typing import Literal, Optional, Dict, List
from datetime import datetime




class CheckoutPayload(BaseModel):
    milestone_id: int = Field(..., description="ID of the milestone")
    amount: float = Field(..., gt=0, description="Payment amount in INR or chosen currency")


    
class PaymentCreate(BaseModel):
    milestone_id: int
    amount: float
    payment_gateway: str  




class PaymentIntentRequest(BaseModel):
    milestone_id: int
    amount: float
    payment_gateway: Literal["stripe"]

class PaymentConfirmRequest(BaseModel):
    payment_intent_id: str

class StripePaymentIntentResponse(BaseModel):
    client_secret: str
    payment_intent_id: str
    amount: float
    status: str

# class StripePaymentIntentResponse(BaseModel):
#     client_secret: str
#     payment_intent_id: str
#     amount: float
#     status: str


# class PaymentIntentRequest(BaseModel):
#     milestone_id: int
#     amount: float
#     payment_gateway: Literal["stripe"]

class PaymentResponse(BaseModel):
    id: str
    milestone_id: str
    amount: float
    status: str
    payment_gateway: str
    stripe_payment_intent_id: Optional[str]
    created_at: datetime

    class Config:
        orm_mode = True






# class SessionDetailsResponse(BaseModel):
#     session_id: str
#     payment_intent_id: Optional[str]
#     amount: float
#     currency: str
#     metadata: Optional[Dict[str, str]]
#     status: str




class MilestoneData(BaseModel):
    proposal_id: int
    name: str
    description: str
    updated_at: datetime
    payment_date: datetime
    milstone_status: str
    payment_status : str

class SessionDetailsResponse(BaseModel):
    session_id: str
    payment_intent_id: Optional[str]
    amount: float
    currency: str
    metadata: Optional[Dict[str, str]]
    status: str
    milestone_data: MilestoneData



# payment histry schema for company 
class CompanyPaymentHistory(BaseModel):
    proposal_id: int
    milestone_id: int
    payment_id: str

    milestone_name: str
    milestone_description: Optional[str]
    milestone_status: str
    milestone_agency: str
    project_name: str

    paid_amount: float
    payment_status: str
    payment_gateway: str
    payment_date: datetime

    updated_at: Optional[datetime]

    class Config:
        orm_mode = True

class CompanyPaymentHistoryResponse(BaseModel):
    status: int
    message: str
    payments: List[CompanyPaymentHistory]



# for company payment details based on payments id

class CompanyPaymentDetailsData(BaseModel):
    payment_id: str
    amount: float
    status: str
    session_id: Optional[str]
    stripe_payment_intent_id: Optional[str]
    payment_gateway: Optional[str]
    payment_created_at: datetime
    agency_id: Optional[int]
    company_id: Optional[int]

    milestone_id: int
    milestone_name: str
    milestone_description: Optional[str]
    milestone_amount: float
    milestone_due_date: Optional[datetime]
    milestone_status: str
    milestone_created_at: datetime

    proposal_id: int
    project_id: int
    project_name: str

    class Config:
        orm_mode = True

class CompanyPaymentDetails(BaseModel):
    status: int
    message: str
    data: CompanyPaymentDetailsData





# payment histry schema for company 
class AgencyPaymentHistory(BaseModel):
    proposal_id: int
    milestone_id: int
    payment_id: str

    milestone_name: str
    milestone_description: Optional[str]
    milestone_status: str
    milestone_company: str
    project_name: str

    paid_amount: float
    payment_status: str
    payment_gateway: str
    payment_date: datetime

    updated_at: Optional[datetime]

    class Config:
        orm_mode = True

class AgencyPaymentHistoryResponse(BaseModel):
    status: int
    message: str
    payments: List[AgencyPaymentHistory]