from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from typing import Dict, Any
from app.models.proposal_models import Proposal
from app.models.payment_models import Payment
from app.models.project_models import Project
from app.models.user_models import User
from app.models.agency_models import Agency
from app.models.company_models import Company
from app.models.subscription_models import Subscription
from app.schemas.agency_schema import AgencyProfileOut, AgencyProfileUpdate
import logging
from sqlalchemy.exc import SQLAlchemyError


# function for getting admin stats

async def admin_stats_service(db: Session, current_user: User):
    try:
        user_id = current_user.get("id") if current_user else None
        print('user_id ===<<<>>', user_id)
        role_id = current_user.get("role_id") if current_user else None
        print('role_id ==<<<>>', role_id)

        total_user = len(db.query(User).filter(User.is_active, User.role_id != 3).all())
        active_project = len(db.query(Project).filter(Project.is_active, Project.status == "active").all())
        hired_project = len(db.query(Project).filter(Project.is_active, Project.status == "hired").all())
        delivered_project = len(db.query(Project).filter(Project.is_active, Project.status == "completed").all())
        proposal_count = len(db.query(Proposal).filter(Proposal.is_active).all())
        hired_proposal = len(db.query(Proposal).filter(Proposal.is_active, Proposal.status == "Hired").all())
        payments = db.query(Payment).filter(Payment.status == "complete").all()
        total_revenue = sum(payment.amount for payment in payments)
        active_agencies = len(db.query(Agency).filter(Agency.is_active).all())
        active_companies = len(db.query(Company).filter(Company.is_active).all())


        return {
            "total_user": total_user,
            "active_project": active_project,
            "delivered_project": delivered_project,
            "hired_project": hired_project,
            "proposal_count": proposal_count,
            "hired_proposal": hired_proposal,
            "total_revenue": total_revenue,
            "active_agencies": active_agencies ,  
            "active_companies" : active_companies
            }

    except Exception as e:
        print("Failed to load data ", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fecth stats: {str(e)}")



