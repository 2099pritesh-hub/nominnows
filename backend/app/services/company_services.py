from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from typing import Dict, Any
from app.models.proposal_models import Proposal
from app.models.project_models import Project
from app.models.payment_models import Payment
from app.models.user_models import User
from app.models.company_models import Company
from app.schemas.company_schemas import CompanyProfileOut, CompanyProfileUpdate
import logging
from sqlalchemy.exc import SQLAlchemyError



# function for get company profile
def company_profile_service(user_id : int, db: Session):

    try: 

        company = db.query(Company).filter(Company.user_id == user_id, Company.is_active == True).first()
        if not company:
            raise HTTPException(status_code=404, detail="Company not found")
    
        profile = {
            "id": company.id,
            "user_id": company.user_id,
            "company_name": company.company_name or "N/A",
            "industry": company.industry or "Not specified",
            "company_size": company.company_size or "Not specified",
            "founded_year": company.founded_year or "Unknown",
            "contact_person": company.contact_person or "N/A",
            "phone_number": company.phone_number or "N/A",
            "email": company.email,
            "website": company.website if company.website else None,
            "location": company.location or "N/A",
            "description": company.description or "No description provided.",
            "logo_url": company.logo_url if company.logo_url else None,
            "social_links": {
            "linkedin": (
                company.social_links.get("linkedin")
                if company.social_links and company.social_links.get("linkedin") not in [None, "", "N/A"]
                else "https://linkedin.com/company/example"
            ),
            "twitter": (
                company.social_links.get("twitter")
                if company.social_links and company.social_links.get("twitter") not in [None, "", "N/A"]
                else "https://twitter.com/example"
            ),
            "facebook": (
                company.social_links.get("facebook")
                if company.social_links and company.social_links.get("facebook") not in [None, "", "N/A"]
                else "https://facebook.com/example"
            ),
        }, 
            "verified": company.verified if company.verified is not None else False,
            "subscription_plan": company.subscription_plan or "Free", 
            "created_at": company.created_at,
            "updated_at": company.updated_at,
            "is_active" : company.is_active
        }


        return CompanyProfileOut(**profile)
    
    except SQLAlchemyError as db_err:
        logging.error(f"Database error while fetching agency profile: {db_err}")
        raise HTTPException(status_code=500, detail="Database error occurred.")

    except Exception as e:
        logging.error(f"Unexpected error in company_profile_service: {e}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred.")
        




# function for update company profile
def upadte_company_profile_service(user_id: int, data: dict, db: Session, current_user: User):
    try:

        role_id = current_user.get('role_id') if current_user else None
        if role_id != 1:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access forbidden: Insufficient role permissions")

        # Validate incoming data
        try:
            validated_data = CompanyProfileUpdate(**data)
        except Exception as e:
            print('Validation error:', e)
            raise HTTPException(status_code=422, detail=str(e))

        company = db.query(Company).filter(Company.user_id == user_id, Company.is_active == True).first()

        if not company:
            raise HTTPException(status_code=404, detail="Company not found")
        
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        #  update only if value is present in the request in user table also
        if 'company_name' in data:
            user.user_name = data['company_name']
        if 'phone_number' in data:
            user.phone_number = data['phone_number']
        if 'email' in data:
            user.email = data['email']

        db.commit()
        db.refresh(user)
        

        # Update only fields that are set in the validated schema
        update_data = validated_data.model_dump(mode="python", exclude_unset=True)

        if 'social_links' in update_data:
            update_data['social_links'] = {
                k: str(v) for k, v in update_data['social_links'].items()
            }

        if 'website' in update_data:
            update_data['website'] = str(update_data['website'])

        for field, value in update_data.items():
            setattr(company, field, value)

        db.commit()
        db.refresh(company)

        return {
            "status": 200,
            "message": "Company profile updated successfully",
            "company": update_data
        }
    
    except Exception as e:
        print('Failed to update company profile ::::', e)
        raise HTTPException(status_code=500, details=f"Failed to update company profile :::: {str(e)}")




# fecth company stats details like escrow funds paid proposal reacieved and many More

async def company_stats_service(db: Session, current_user: User):
    try:

        user_id = current_user.get("id") if current_user else None
        if not user_id:
            raise HTTPException(status_code=401, detail="Unauthorized")

        # ✅ Get company linked to this user
        company = db.query(Company).filter(
            Company.user_id == user_id,
            Company.is_active == True
        ).first()

        if not company:
            raise HTTPException(status_code=404, detail="Company not found")

        # ✅ Get all active projects created by this company
        active_projects = db.query(Project).filter(
            Project.created_by == user_id,
            Project.is_active == True
        ).all()

        project_count = len(active_projects)
        project_ids = [pro.id for pro in active_projects]

        # ✅ Completed projects count
        completed_projects = db.query(Project).filter(
            Project.created_by == user_id,
            Project.is_active == True,
            Project.status == "completed"
        ).count()

        # ✅ Total proposals for these projects
        total_proposals = 0
        if project_ids:
            total_proposals = db.query(Proposal).filter(
                Proposal.project_id.in_(project_ids),
                Proposal.is_active == True
            ).count()

        # ✅ Total amount paid by this company
        payments = db.query(Payment).filter(
            Payment.company_id == company.id,
            Payment.status == "complete"
        ).all()

        total_amount_paid = sum(payment.amount for payment in payments)

        return {
            "project_count": project_count,
            "proposal_count": total_proposals,
            "total_amount_paid": total_amount_paid,
            "completed_projects": completed_projects if completed_projects else 0
        }

    except Exception as e:
        print('Failed to load status', e)
        raise HTTPException(status_code=500, details=f"Failed to laod stats data {str(e)}")