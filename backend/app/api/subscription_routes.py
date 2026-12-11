from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.subscription_models import Subscription, SubscriptionHistory
from app.schemas.subscription_schemas import (
    SubscriptionCreate, 
    SubscriptionResponse, 
    SubscriptionSuccessResponse
)
from app.services import subscription_service
from app.services.auth_service import get_authenticated_user
from app.models.user_models import User

router = APIRouter()

@router.post("/subscriptions/checkout")
def create_checkout(subscription_data: SubscriptionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    """Create Stripe checkout session for subscription"""
    try:
        session = subscription_service.create_stripe_checkout_session(subscription_data, current_user, db)
        return {"checkout_url": session.url, "session_id": session.id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ✅ NEW: Enhanced endpoint for subscription session details (for success page)
@router.get("/subscriptions/stripe/session/{session_id}", response_model=SubscriptionSuccessResponse)
def get_subscription_session(session_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    """
    Get subscription session details for success page display
    """
    try:
        session_details = subscription_service.get_subscription_session_details(current_user, db, session_id)
        return session_details
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/subscriptions/confirm/{session_id}")
def confirm_subscription(session_id: str, agency_id: int, db: Session = Depends(get_db)):
    """
    Confirm payment and create subscription record in database
    """
    try:
        subscription = subscription_service.confirm_payment_and_create_subscription(
            db, session_id, agency_id
        )
        return {
            "message": "Subscription created successfully",
            "subscription_id": subscription.id,
            "plan_name": subscription.name,
            "is_active": subscription.is_active
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/subscriptions/success")
def subscription_success_redirect(session_id: str):
    """
    ✅ UPDATED: Redirect endpoint for Stripe success callback
    This handles the Stripe redirect and can forward to frontend
    """
    # This endpoint receives the Stripe callback and can redirect to frontend
    frontend_url = f"http://localhost:3000/subscription-success?session_id={session_id}"
    return {
        "message": "Subscription payment successful", 
        "redirect_url": frontend_url,
        "session_id": session_id
    }

@router.get("/subscriptions/cancel")
def subscription_cancel():
    """Handle subscription payment cancellation"""
    return {
        "message": "Subscription payment was cancelled",
        "redirect_url": "http://localhost:3000/subscription?cancelled=true"
    }

# ✅ BONUS: Get current subscription for an agency
@router.get("/subscriptions/agency/{agency_id}", response_model=SubscriptionResponse)
def get_agency_subscription(agency_id: int, db: Session = Depends(get_db)):
    """Get current active subscription for an agency"""
    subscription = db.query(Subscription).filter(
        Subscription.agency_id == agency_id,
        Subscription.is_active == True
    ).first()
    
    if not subscription:
        raise HTTPException(status_code=404, detail="No active subscription found")
    
    return subscription