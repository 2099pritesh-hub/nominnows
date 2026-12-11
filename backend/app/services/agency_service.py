from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from typing import Dict, Any
from app.models.proposal_models import Proposal
from app.models.payment_models import Payment
from app.models.project_models import Project
from app.models.user_models import User
from app.models.agency_models import Agency
from app.models.subscription_models import Subscription
from app.schemas.agency_schema import AgencyProfileOut, AgencyProfileUpdate
import logging
from sqlalchemy.exc import SQLAlchemyError


def fetch_agency_dashboard(db: Session, current_user: User) -> Dict[str, Any]:
    try:

        user_id = current_user.get("id") if current_user else None
        role_id = current_user.get("role_id") if current_user else None

        if role_id != 2:
            raise HTTPException(status_code=403, detail="Only agencies can access this dashboard")

        # 1. Proposals count
        total_proposals = db.query(func.count(Proposal.id)).filter(
            Proposal.created_by == user_id,
            Proposal.is_active.is_(True)
        ).scalar()

        # 2. Active projects linked to proposals
        active_projects = db.query(Project.id).join(Proposal).filter(
            Proposal.created_by == user_id,
            Proposal.is_active.is_(True),
            Project.status.in_(["active", "in_progress"]),
            Project.is_active.is_(True)
        ).distinct().count()

        # 3. All projects (optional filter to show only relevant)
        projects = db.query(Project).filter(
            Project.is_active.is_(True),
            Project.status.in_(["active", "draft"])
        ).all()

        print('projects ankit  =<<<>>', projects)

        # 4. project suggetion for agency 

        project_suggestions = []

        for project in projects:
            project_suggestions.append({
                "project_id": project.id,
                "project_name" : project.project_name,
                "min_budget" : project.min_budget,
                "max_budget" : project.max_budget,
                "project_type" : project.project_type,
                "tech_stack": project.tech_stack,
                "status" : project.status
            })

        # 4. Proposals submitted by the current agency
        proposals = db.query(Proposal).filter(
            Proposal.created_by == user_id,
            Proposal.is_active.is_(True)
        ).all()

        # 5. Format proposals with message
        formatted_proposals = []
        for proposal in proposals:
            related_project = next((p for p in projects if p.id == proposal.project_id), None)
            project_name = related_project.project_name if related_project else "a project"
            formatted_proposals.append({
                "proposal_id": proposal.id,
                "project_id": proposal.project_id,
                "created_by": proposal.created_by,
                "status": proposal.status,
                "created_at": proposal.created_at,
                "message": f"You submitted a proposal for the '{project_name}' project"
            })

        # 6. Stats
        stats = {
            "proposals": total_proposals,
            "activeProjects": active_projects,
            "fundsInEscrow": 0,  
            "performanceScore": 4.5 
        }

        return {
            "stats": stats,
            "projects": [p.__dict__ for p in projects], 
            "proposals": formatted_proposals,
            "project_suggestions": project_suggestions,
        }
    
    except Exception as e:
        print("Failed to load dashboard data ", str(e))
        raise HTTPException(status_code=500, detail=f"Failed  to load Agency dashboard data: {str(e)}")



# function for get agency profile

def agency_profile_service(user_id: int, db: Session):
    try:
        agency = db.query(Agency).filter(Agency.user_id == user_id, Agency.is_active == True).first()

        subscription = db.query(Subscription).filter(Subscription.is_active == True, Subscription.agency_id == agency.id).first()
        plan_name = ''
        if(subscription):
            plan_name = subscription.name

        if not agency:
            raise HTTPException(status_code=404, detail="Agency not found")

        profile = {
            "id": agency.id,
            "plan_name": plan_name if plan_name else "Free",
            "user_id": agency.user_id,
            "agency_name": agency.agency_name or "N/A",
            "industry": agency.industry or "Not specified",
            "agency_size": agency.agency_size or "Not specified",
            "founded_year": agency.founded_year or "Unknown",
            "contact_person": agency.contact_person or "N/A",
            "phone_number": agency.phone_number or "N/A",
            "email": agency.email,
            "website": agency.website if agency.website else None,
            "location": agency.location or "N/A",
            "description": agency.description or "No description provided.",
            "logo_url": agency.logo_url if agency.logo_url else None,
            "social_links": {
                "linkedin": (
                    agency.social_links.get("linkedin")
                    if agency.social_links and agency.social_links.get("linkedin") not in [None, "", "N/A"]
                    else "https://linkedin.com/company/example"
                ),
                "twitter": (
                    agency.social_links.get("twitter")
                    if agency.social_links and agency.social_links.get("twitter") not in [None, "", "N/A"]
                    else "https://twitter.com/example"
                ),
                "facebook": (
                    agency.social_links.get("facebook")
                    if agency.social_links and agency.social_links.get("facebook") not in [None, "", "N/A"]
                    else "https://facebook.com/example"
                ),
            },
            "verified": agency.verified if agency.verified is not None else False,
            "created_at": agency.created_at,
            "updated_at": agency.updated_at,
            "is_active": agency.is_active
        }

        return AgencyProfileOut(**profile)

    except SQLAlchemyError as db_err:
        logging.error(f"Database error while fetching agency profile: {db_err}")
        raise HTTPException(status_code=500, detail="Database error occurred.")

    except Exception as e:
        logging.error(f"Unexpected error in agency_profile_service: {e}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred.")
    


# function for update agency profile
def upadte_agency_profile_service(user_id: int, data: dict, db: Session, current_user: User):
    try:

        role_id = current_user.get('role_id') if current_user else None

        if role_id != 2:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access forbidden: Insufficient role permissions")

        # Validate incoming data
        try:
            validated_data = AgencyProfileUpdate(**data)
        except Exception as e:
            print('Validation error:', e)
            raise HTTPException(status_code=422, detail=str(e))

        agency = db.query(Agency).filter(Agency.user_id == user_id, Agency.is_active == True).first()

        # ✅ Update the User model
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Optional: update only if value is present in the request
        if 'agency_name' in data:
            user.user_name = data['agency_name']
        if 'phone_number' in data:
            user.phone_number = data['phone_number']
        if 'email' in data:
            user.email = data['email']

        db.commit()
        db.refresh(user)



        if not agency:
            raise HTTPException(status_code=404, detail="Agency not found")
        
    

        # Update only fields that are set in the validated schema
        update_data = validated_data.model_dump(mode="python", exclude_unset=True)

        if 'social_links' in update_data:
            update_data['social_links'] = {
                k: str(v) for k, v in update_data['social_links'].items()
            }

        if 'website' in update_data:
            update_data['website'] = str(update_data['website'])

        for field, value in update_data.items():
            setattr(agency, field, value)

        db.commit()
        db.refresh(agency)

        return {
            "status": 200,
            "message": "Agency profile updated successfully",
            "company": update_data
        }
    
    except Exception as e:
        print("Failed to updated profile ", str(e))
        raise HTTPException(status_code=500, detail=f"Failed Agency profile updated: {str(e)}")




# fecth agency stats details like escrow funds paid proposal reacieved and many More
async def agency_stats_service(db: Session, current_user: User):
    try:

        user_id = current_user.get("id") if current_user else None
        if not user_id:
            raise HTTPException(status_code=401, detail="Unauthorized")

        # ✅ Get agency linked to this user
        agency = db.query(Agency).filter(
            Agency.user_id == user_id,
            Agency.is_active == True
        ).first()

        if not agency:
            raise HTTPException(status_code=404, detail="Agency not found")

        # ✅ Get all proposals submitted by this agency
        proposals = db.query(Proposal).filter(
            Proposal.created_by == user_id,
            Proposal.is_active == True
        ).all()

        proposal_count = len(proposals)

        # ✅ Unique projects where agency has submitted proposals
        project_ids = list({p.project_id for p in proposals})
        project_count = len(project_ids)  

        # ✅ Completed projects (agency successfully delivered)
        completed_projects = 0
        if project_ids:
            completed_projects = db.query(Project).filter(
                Project.id.in_(project_ids),
                Project.status == "completed",
                Project.is_active == True
            ).count()
    

        # ✅ Total amount received by agency
        payments = db.query(Payment).filter(
            Payment.agency_id == agency.id,
            Payment.status == "complete"
        ).all()
        total_amount_received = sum(payment.amount for payment in payments)

        return {
        "project_count": project_count,
        "proposal_count": proposal_count,
        "total_amount_received": total_amount_received,
        "completed_projects": completed_projects ,  
    }

    except Exception as e:
        print("Failed to load stats ", str(e))
        raise HTTPException(status_code=500, detail=f"Failed load agency stats : {str(e)}")
