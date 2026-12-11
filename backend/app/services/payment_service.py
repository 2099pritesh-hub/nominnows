import httpx
import json
from typing import List, Optional, Dict, Any
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, aliased, joinedload
import stripe
import uuid
from datetime import datetime
import os

from app.core.database import get_db
from app.schemas.payment_schemas import SessionDetailsResponse
from app.models.proposal_models import Milestone, MilestoneStatus
from app.models.payment_models import Payment
from app.models.proposal_models import Milestone, Proposal
from app.models.project_models import Project
from app.models.user_models import User
from app.models.agency_models import Agency
from app.models.company_models import Company
from app.models.notification_models import Notification
from app.schemas.payment_schemas import (
    PaymentCreate,
    PaymentResponse,
    StripePaymentIntentResponse,
    PaymentConfirmRequest,
    CheckoutPayload,
    CompanyPaymentHistory,
    CompanyPaymentHistoryResponse,
    CompanyPaymentDetailsData,
    CompanyPaymentDetails,
    AgencyPaymentHistory,
    AgencyPaymentHistoryResponse
)
from datetime import datetime

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
FRONTEND_URL = os.getenv("FRONTEND_URL")

# Helper functions to reduce code repetition




def validate_user_role(current_user: Dict, expected_role: int) -> int:
    """Validate user role and return user_id"""
    if not current_user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    user_id = current_user.get("id")
    role_id = current_user.get("role_id")
    
    if role_id != expected_role:
        raise HTTPException(status_code=403, detail="Unauthorized access")
    
    return user_id

def get_entity_by_user(db: Session, model_class, user_id: int, entity_name: str):
    """Generic function to get company or agency by user_id"""
    entity = db.query(model_class).filter(
        model_class.user_id == user_id,
        model_class.is_active == True
    ).first()
    
    if not entity:
        raise HTTPException(status_code=404, detail=f"{entity_name} not found")
    
    return entity

def get_active_entity(db: Session, model_class, entity_id: int, entity_name: str):
    """Generic function to get any active entity by ID"""
    entity = db.query(model_class).filter(
        model_class.id == entity_id,
        model_class.is_active == True
    ).first()
    
    if not entity:
        raise HTTPException(status_code=404, detail=f"{entity_name} not found")
    
    return entity

def get_payment_related_entities(db: Session, payment: Payment):
    """Get all entities related to a payment (milestone, proposal, project, agency, company)"""
    milestone = get_active_entity(db, Milestone, payment.milestone_id, "Milestone")
    proposal = get_active_entity(db, Proposal, milestone.proposal_id, "Proposal")
    project = get_active_entity(db, Project, proposal.project_id, "Project")
    agency = get_active_entity(db, Agency, payment.agency_id, "Agency")
    company = get_active_entity(db, Company, payment.company_id, "Company")
    
    return {
        'milestone': milestone,
        'proposal': proposal,
        'project': project,
        'agency': agency,
        'company': company
    }

def build_payment_details_response(payment: Payment, entities: Dict) -> Dict[str, Any]:
    """Build standardized payment details response"""
    milestone = entities['milestone']
    project = entities['project']
    agency = entities['agency']
    company = entities['company']
    
    return {
        "status": 200,
        "message": "Payment Details Fetched Successfully",
        "data": {
            # Payment details
            "payment_id": payment.id,
            "amount": payment.amount,
            "status": payment.status,
            "session_id": payment.session_id,
            "stripe_payment_intent_id": payment.stripe_payment_intent_id,
            "payment_gateway": payment.payment_gateway,
            "payment_created_at": payment.created_at,
            "agency_id": payment.agency_id,
            "company_id": payment.company_id,
            
            # Milestone details
            "milestone_id": milestone.id,
            "milestone_name": milestone.name,
            "milestone_description": milestone.description,
            "milestone_amount": milestone.amount,
            "milestone_due_date": milestone.due_date,
            "milestone_status": milestone.status,
            "milestone_created_at": milestone.created_at,
            
            # Project and proposal details
            "proposal_id": milestone.proposal_id,
            "project_id": project.id,
            "project_name": project.project_name,
            
            # Entity names
            "company_name": company.company_name,
            "agency_name": agency.agency_name
        }
    }


# function for create strip session
async def create_checkout_session_service(payload: CheckoutPayload, db: Session, current_user: User):
    print("FRONTEND_URL:", FRONTEND_URL)
    print("Received payload:", payload)

    if not current_user:
        raise HTTPException(status_code=401, detail="Unauthorized")

    user_id = current_user.get('id')
    customer_email = current_user.get('email')

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            mode="payment",
            line_items=[{
                "price_data": {
                    "currency": "usd",
                    "product_data": {
                        "name": f"Milestone #{payload.milestone_id}",
                    },
                    "unit_amount": int(payload.amount * 100),  
                },
                "quantity": 1,
            }],
            success_url=f"{FRONTEND_URL}/payments/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{FRONTEND_URL}/payments/cancelled",
            metadata={
                "milestone_id": str(payload.milestone_id),
                "user_id": str(user_id),
            },
            customer_email=customer_email,
            billing_address_collection="required",
        )

        print("✅ Stripe session created:", session.url)
        return {"checkout_url": session.url}

    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=f"Stripe error: {e.user_message or str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")
    

# get payment details service 

async def gstore_payment_details_service(session_id: str, db: Session, current_user: User):
    if not current_user or current_user.get('role_id') != 1:
        raise HTTPException(status_code=403, detail="Unauthorized access")

    try:
        session = stripe.checkout.Session.retrieve(session_id, expand=["payment_intent"])

        if not session or not session.payment_intent:
            raise HTTPException(status_code=400, detail="Invalid Stripe session or missing payment intent.")

        payment_intent_id = session.payment_intent.id
        amount_in_rupees = session.amount_total / 100
        metadata = session.metadata or {}

        milestone_id = int(metadata.get("milestone_id"))
        user_id = int(metadata.get("user_id"))

        # Fetch the milestone
        milestone = db.query(Milestone).filter(
            Milestone.id == milestone_id,
            Milestone.is_active == True
        ).first()

        if not milestone:
            raise HTTPException(status_code=404, detail="Milestone not found")

        agency_id = milestone.agency_id

        # Fetch the company based on current user
        company = db.query(Company).filter(
            Company.user_id == current_user.get("id"),
            Company.is_active == True
        ).first()

        if not company:
            raise HTTPException(status_code=404, detail="Company not found")

        company_id = company.id

        # Check if payment already exists
        existing_payment = db.query(Payment).filter(
            Payment.stripe_payment_intent_id == payment_intent_id
        ).first()

        if not existing_payment:
            # Insert new payment
            new_payment = Payment(
                id=str(uuid.uuid4()),
                milestone_id=milestone_id,
                session_id=session_id,
                amount=amount_in_rupees,
                status="complete",
                stripe_payment_intent_id=payment_intent_id,
                payment_gateway="stripe",
                created_at=datetime.utcnow(),
                agency_id=agency_id,
                company_id=company_id,
            )
            db.add(new_payment)

            # Update milestone status to PAID
            milestone.status = MilestoneStatus.PAID

            db.commit()
            db.refresh(new_payment)
            payment = new_payment
        else:
            payment = existing_payment

        # Prepare milestone data for response
        milestone_data = {
            "proposal_id": milestone.proposal_id,
            "name": milestone.name,
            "description": milestone.description,
            "updated_at": milestone.updated_at,
            "payment_date": payment.created_at,
            "milstone_status": milestone.status,
            "payment_status": payment.status
        }

        return {
            "session_id": session.id,
            "payment_intent_id": payment_intent_id,
            "amount": amount_in_rupees,
            "currency": session.currency,
            "metadata": dict(metadata),
            "status": session.status,
            "milestone_data": milestone_data
        }

    except stripe.error.InvalidRequestError:
        raise HTTPException(status_code=404, detail=f"Stripe session with ID '{session_id}' not found.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

async def get_payments_history(
    db: Session, 
    current_user: Dict, 
    role_id: int, 
    entity_model, 
    entity_name: str,
    history_class,
    response_class,
    entity_field_name: str
):
    """Generic function to get payment history for company or agency"""
    try:
        user_id = validate_user_role(current_user, role_id)
        entity = get_entity_by_user(db, entity_model, user_id, entity_name)
        
        # Get payments based on entity type
        payment_filter = getattr(Payment, f"{entity_name.lower()}_id") == entity.id
        payments = db.query(Payment).filter(
            payment_filter,
            Payment.is_active == True
        ).all()

        payment_data = []

        for payment in payments:
            try:
                entities = get_payment_related_entities(db, payment)
                
                # For company payments, validate project ownership
                if entity_name == "Company":
                    if entities['project'].created_by != user_id:
                        continue
                
                # Get the other entity name (agency for company, company for agency)
                other_entity_name = entities['agency'].agency_name if entity_name == "Company" else entities['company'].company_name
                
                payment_data.append(history_class(
                    proposal_id=entities['milestone'].proposal_id,
                    milestone_id=entities['milestone'].id,
                    payment_id=payment.id,
                    milestone_name=entities['milestone'].name,
                    milestone_description=entities['milestone'].description,
                    milestone_status=entities['milestone'].status,
                    **{f"milestone_{entity_field_name}": other_entity_name},
                    project_name=entities['project'].project_name,
                    paid_amount=payment.amount,
                    payment_status=payment.status,
                    payment_gateway=payment.payment_gateway,
                    payment_date=payment.created_at,
                    updated_at=entities['milestone'].updated_at
                ))

            except Exception as e:
                print(f"Error processing payment ID {payment.id}: {str(e)}")
                continue

        return response_class(
            status=200,
            message=f"{entity_name} payment history fetched successfully",
            payments=payment_data
        )

    except Exception as e:
        print(f"Service error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

async def company_payments_history_service(db: Session, current_user: Dict):
    """Get payment history for company"""
    return await get_payments_history(
        db=db,
        current_user=current_user,
        role_id=1,
        entity_model=Company,
        entity_name="Company",
        history_class=CompanyPaymentHistory,
        response_class=CompanyPaymentHistoryResponse,
        entity_field_name="agency"
    )

async def agency_payments_history_service(db: Session, current_user: Dict):
    """Get payment history for agency"""
    return await get_payments_history(
        db=db,
        current_user=current_user,
        role_id=2,
        entity_model=Agency,
        entity_name="Agency",
        history_class=AgencyPaymentHistory,
        response_class=AgencyPaymentHistoryResponse,
        entity_field_name="company"
    )

async def get_payment_details(payment_id: str, db: Session, current_user: Dict, expected_role: int):
    """Generic function to get payment details for company or agency"""
    validate_user_role(current_user, expected_role)
    
    payment = get_active_entity(db, Payment, payment_id, "Payment")
    entities = get_payment_related_entities(db, payment)
    
    return build_payment_details_response(payment, entities)

async def company_payment_details_service(payment_id: str, db: Session, current_user: Dict):
    """Get payment details for company"""
    return await get_payment_details(payment_id, db, current_user, expected_role=1)

async def agency_payment_details_service(payment_id: str, db: Session, current_user: Dict):
    """Get payment details for agency"""
    return await get_payment_details(payment_id, db, current_user, expected_role=2)