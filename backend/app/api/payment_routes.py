from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import stripe
import uuid
from datetime import datetime
from app.core.database import get_db
from app.models.payment_models import Payment
from app.models.user_models import User
from app.services.auth_service import get_authenticated_user
from app.schemas.payment_schemas import SessionDetailsResponse
from app.models.proposal_models import Milestone
from app.models.payment_models import Payment
from app.models.company_models import Company
from app.models.proposal_models import Milestone, MilestoneStatus
from app.schemas.payment_schemas import (
    PaymentCreate,
    PaymentResponse,
    StripePaymentIntentResponse,
    PaymentConfirmRequest,
    CheckoutPayload,
    CompanyPaymentDetails
)



from app.services.payment_service import(
create_checkout_session_service,
company_payments_history_service,
company_payment_details_service,
agency_payments_history_service,
agency_payment_details_service,
gstore_payment_details_service
)



router = APIRouter()


# routes for create stripe session 
@router.post("/create-checkout-session")
async def create_checkout_session(payload: CheckoutPayload ,db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await create_checkout_session_service(payload, db, current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
   

# routes for store payment details based on session 
@router.get("/stripe/session/{session_id}", response_model=SessionDetailsResponse)
async def store_payment_details_routes(  session_id: str,  db: Session = Depends(get_db),  current_user: User = Depends(get_authenticated_user)
):
    try:
        result = await gstore_payment_details_service(session_id, db, current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# routes for fetch company payment history

@router.get("/company-history")
async def company_payments_history_routes(db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await company_payments_history_service(db, current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# routes for fetch payment details based on payment id 

@router.get("/company-details/{payment_id}")
async def company_payment_details_routes(payment_id: str, db: Session = Depends(get_db),  current_user: User = Depends(get_authenticated_user)):

    try:
        result = await company_payment_details_service(payment_id, db, current_user)
        return result
    
    except Exception as e:
        raise HTTPException(status_code=404, detail="Payment not found")



# fetch agency payment history

@router.get("/agency-history")
async def agency_payments_history_routes(db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await agency_payments_history_service(db, current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    




# routes for fetch payment details based on payment id 

@router.get("/agency-details/{payment_id}")
async def agency_payment_details_routes(payment_id: str, db: Session = Depends(get_db),  current_user: User = Depends(get_authenticated_user)):

    try:
        result = await agency_payment_details_service(payment_id, db, current_user)
        return result
    
    except Exception as e:
        raise HTTPException(status_code=404, detail="Payment not found")