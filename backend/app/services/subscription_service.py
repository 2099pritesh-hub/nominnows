import stripe
import os
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.subscription_models import Subscription, SubscriptionHistory
from app.schemas.subscription_schemas import SubscriptionCreate, SubscriptionSuccessResponse
from app.models.agency_models import Agency
from app.models.user_models import User

# ✅ Load Stripe API key from environment
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")


# -----------------------
#  Create Stripe Checkout
# -----------------------
def create_stripe_checkout_session(subscription_data: SubscriptionCreate, current_user: User, db: Session):
    """Create a Stripe Checkout session with enhanced metadata."""

    user_id = current_user.get('id') if current_user else None 
    print('user id for session ::::', user_id)
    agency = db.query(Agency).filter(Agency.is_active == True, Agency.user_id == user_id).first()

    if not agency:
        raise Exception("Active agency not found")
    
    print('subscription_data ===<<<<>>>', subscription_data)
    
    customer_email = agency.email
    customer_name = agency.agency_name
    customer_address = agency.location
    agency_id = agency.id

    plan_display_names = {
        "Pro": "Professional Plan",
        "Elite": "Elite Plan",
        "Free": "Free Plan"
    }
    
    # Convert dollars to cents for Stripe (Stripe expects cents)
    amount_in_cents = int(subscription_data.amount * 100)
    
    session = stripe.checkout.Session.create(
        payment_method_types=['card'],
        billing_address_collection="required",
        customer_email=customer_email,
        line_items=[{
            "price_data": {
                "currency": "usd",
                "product_data": {
                    "name": plan_display_names.get(subscription_data.name, subscription_data.name),
                    "description": f"Monthly subscription to {subscription_data.name} plan",
                },
                "unit_amount": amount_in_cents,  # Stripe expects cents
            },
            "quantity": 1
        }],
        mode="payment",
        metadata={
            "agency_id": str(agency_id),
            "plan_name": subscription_data.name,
            "customer_name": customer_name,
            "customer_address": customer_address,
            "subscription_type": "monthly",
            "amount_dollars": str(subscription_data.amount)  # Store dollar amount in metadata
        },
        success_url="http://localhost:3000/subscription-success?session_id={CHECKOUT_SESSION_ID}",
        cancel_url="http://localhost:3000/subscription?cancelled=true",
    )
    return session


# -----------------------------------------
#  Helper: Create subscription & history
# -----------------------------------------
# def create_subscription_with_history(
#     db: Session,
#     agency_id: int,
#     plan_name: str,
#     amount_dollars: float,
#     session_id: str,
#     stripe_price_id: str
# ) -> Subscription:
#     """Insert into subscriptions and subscription_history in one transaction."""
#     start_date = datetime.utcnow()
#     end_date = start_date + timedelta(days=28)

#     # Deactivate existing subscription for this agency
#     existing_subscription = db.query(Subscription).filter(
#         Subscription.agency_id == agency_id,
#         Subscription.is_active == True
#     ).first()
#     if existing_subscription:
#         existing_subscription.is_active = False
#         existing_subscription.updated_at = datetime.utcnow()


#     # if user have alredy subscription plan like premium than uograde plan 

#     previous_plan = db.query(Subscription).filter(Subscription.agency_id == agency_id and Subscription.is_active == True).first()
#     previous_plan = previous_plan.name
#     print('previous_plan ==<<<>>', previous_plan)

#     # Create subscription (storing amount in dollars)
#     subscription = Subscription(
#         name=plan_name,
#         amount=amount_dollars,  # Store in dollars
#         agency_id=agency_id,
#         start_date=start_date,
#         end_date=end_date,
#         session_id=session_id,
#         stripe_price_id=stripe_price_id,
#         is_active=True
#     )
#     db.add(subscription)
#     db.flush()

#     # Create history (storing price in dollars)
#     history = SubscriptionHistory(
#         agency_id=agency_id,
#         subscription_name=plan_name,
#         amount=amount_dollars,  # Store in dollars
#         start_date=start_date,
#         end_date=end_date
#     )
#     db.add(history)

#     db.commit()
#     db.refresh(subscription)
#     return subscription


def create_subscription_with_history(
    db: Session,
    agency_id: int,
    plan_name: str,
    amount_dollars: float,
    session_id: str,
    stripe_price_id: str
) -> Subscription:
    start_date = datetime.utcnow()
    end_date = start_date + timedelta(days=28)

    existing_subscription = db.query(Subscription).filter(
        Subscription.agency_id == agency_id,
        Subscription.is_active == True
    ).first()

    if existing_subscription:
        existing_subscription.name = plan_name
        existing_subscription.amount = amount_dollars
        existing_subscription.start_date = start_date
        existing_subscription.end_date = end_date
        existing_subscription.session_id = session_id
        existing_subscription.stripe_price_id = stripe_price_id
        existing_subscription.updated_at = datetime.utcnow()
        subscription = existing_subscription
    else:
        subscription = Subscription(
            name=plan_name,
            amount=amount_dollars,
            agency_id=agency_id,
            start_date=start_date,
            end_date=end_date,
            session_id=session_id,
            stripe_price_id=stripe_price_id,
            is_active=True
        )
        db.add(subscription)
        db.flush()  # ✅ ensures subscription.id is generated before history insert

    # Always log history with subscription_id
    history = SubscriptionHistory(
        agency_id=agency_id,
        subscription_id=subscription.id, 
        subscription_name=plan_name,
        amount=amount_dollars,
        start_date=start_date,
        end_date=end_date
    )
    db.add(history)

    db.commit()
    db.refresh(subscription)

    return subscription

# --------------------------------------------------
#  Get subscription details & insert if not exists
# --------------------------------------------------
def get_subscription_session_details(current_user: User, db: Session, session_id: str) -> SubscriptionSuccessResponse:
    try:
        user_id = current_user.get('id') if current_user else None
        agency = db.query(Agency).filter(
            Agency.user_id == user_id,
            Agency.is_active == True
        ).first()

        if not agency:
            raise Exception("Active agency not found")

        stripe_session = stripe.checkout.Session.retrieve(session_id, expand=['payment_intent'])

        if stripe_session.payment_status != "paid":
            raise Exception("Payment not completed")

        metadata = stripe_session.metadata or {}
        plan_name = metadata.get('plan_name', 'Unknown')
        payment_intent = stripe_session.payment_intent
        
        # Convert cents back to dollars for storage
        amount_dollars = stripe_session.amount_total / 100.0

        existing_subscription = db.query(Subscription).filter(
            Subscription.session_id == session_id
        ).first()

        if not existing_subscription:
            create_subscription_with_history(
                db=db,
                agency_id=agency.id,
                plan_name=plan_name,
                amount_dollars=amount_dollars, 
                session_id=session_id,
                stripe_price_id=payment_intent.id if payment_intent else ""
            )

        # Prepare response
        start_date = datetime.utcnow()
        end_date = start_date + timedelta(days=28)

        return SubscriptionSuccessResponse(
            user_id= user_id,
            amount=amount_dollars,  
            currency=stripe_session.currency,
            payment_intent_id=payment_intent.id if payment_intent else "",
            session_id=session_id,
            subscription_data={
                "plan_name": plan_name,
                "subscription_status": "active",
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
                "next_billing_date": end_date.isoformat(),
                "billing_cycle": "monthly",
                "auto_renewal": True
            },
            customer_data={
                "email": stripe_session.customer_details.email if stripe_session.customer_details else "",
                "name": metadata.get('customer_name', ''),
                "address": metadata.get('customer_address', ''),
                "phone": stripe_session.customer_details.phone if stripe_session.customer_details else ""
            }
        )
    except Exception as e:
        raise Exception(f"Error retrieving session details: {str(e)}")


# ------------------------------------------------------
#  Confirm payment & insert subscription for webhooks
# ------------------------------------------------------
def confirm_payment_and_create_subscription(db: Session, session_id: str, agency_id: int):
    try:
        stripe_session = stripe.checkout.Session.retrieve(session_id)

        if stripe_session.payment_status != "paid":
            raise Exception("Payment not completed")

        metadata = stripe_session.metadata or {}
        plan_name = metadata.get('plan_name', 'Unknown Plan')
        
        # Convert cents to dollars
        amount_dollars = stripe_session.amount_total / 100.0

        return create_subscription_with_history(
            db=db,
            agency_id=agency_id,
            plan_name=plan_name,
            amount_dollars=amount_dollars,  # Store in dollars
            session_id=session_id,
            stripe_price_id=stripe_session.id
        )
    except Exception as e:
        db.rollback()
        raise Exception(f"Error creating subscription: {str(e)}")


# ------------------------------------------------------
#  Auto-downgrade expired subscriptions to "Free Plan"
# ------------------------------------------------------
def downgrade_expired_subscriptions(db: Session):
    """Downgrade any expired subscriptions to Free Plan."""
    now = datetime.utcnow()
    expired_subs = db.query(Subscription).filter(
        Subscription.end_date < now,
        Subscription.is_active == True
    ).all()

    for sub in expired_subs:
        sub.is_active = False
        sub.updated_at = now

        # Add free plan subscription
        create_subscription_with_history(
            db=db,
            agency_id=sub.agency_id,
            plan_name="Free",
            amount_dollars=0.0,  # Free plan in dollars
            session_id=f"auto_free_{sub.id}_{int(now.timestamp())}",
            stripe_price_id="free_plan_auto"
        )

    db.commit()