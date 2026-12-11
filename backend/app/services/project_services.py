from datetime import datetime
import requests
import json
from typing import Optional, Dict, Any, List
from fastapi import Depends, HTTPException, status, Query, BackgroundTasks
from sqlalchemy.orm import Session,aliased,joinedload
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy import or_, desc, func
from fastapi.encoders import jsonable_encoder
from app.utils.email_utils import send_email
from app.models.user_models import User
from app.models.project_models import Project
from app.models.proposal_models import Proposal
from app.models.agency_models import Agency
from app.models.subscription_models import Subscription
from app.core.database import get_db

from app.utils.generic_filter import apply_filters


# function for generation of project description
async def generate_project_description(brief: str) -> str:
    prompt = f"""
            Generate detailed, professional software project requirements based on this brief:

            "{brief}"

            Return a clear, structured response (bulleted list or paragraphs) that outlines:
            - Key features
            - Functional scope
            - Target users
            - Technology suggestions (optional)
            - Expected outcomes
            """

    try:
        response = requests.post("http://localhost:11434/api/generate",
    json={"model": "gemma:2b", "prompt": prompt}, stream=True
)
        response.raise_for_status()
    except requests.RequestException as e:
        print("❌ Error connecting to Ollama:", e)
        raise HTTPException(status_code=500, detail="Failed to connect to Ollama")

    # Accumulate streamed responses
    description_parts = []

    for line in response.iter_lines():
        if line:
            try:
                decoded = line.decode("utf-8").strip()
                # Each line may be JSON like {"response": "text"}
                chunk = json.loads(decoded)
                description_parts.append(chunk.get("response", ""))
            except json.JSONDecodeError:
                print("⚠️ Skipped invalid JSON line:", line)

    full_description = "".join(description_parts).strip()
    return full_description


 # service for posting project

# service function for post the project also email notification for subscribed agencies who have subscription pro or elite
async def post_project_service(data: dict, db: Session, current_user: User, background_tasks: BackgroundTasks):
    user_id = current_user.get("id") if current_user else None
    suggested_agencies = ['ankit.mishra@atlanticksolutions.com', 'ankit.mishra10021997@gmail.com']

    # ✅  filter condition using SQLAlchemy 
    agencies = (
        db.query(Agency)
        .filter(Agency.is_active == True)
        .all()
    )

    for agency in agencies:
        subscription = (
            db.query(Subscription)
            .filter(
                Subscription.agency_id == agency.id,
                Subscription.name.in_(["Pro", "Elite"]) 
            )
            .first()
        )
        if subscription:
            suggested_agencies.append(agency.email)

    print("suggested_agencies ==<<<>>", suggested_agencies)

    try:
        new_project = Project(
            project_name=data.get("projectName", "Untitled Project"),
            description=data.get("description", ""),
            region=data.get("region") or None,
            tech_stack=data.get("techStack", []),
            min_budget=float(data.get("minBudget", 5000)),
            max_budget=float(data.get("maxBudget", 10000)),
            project_type=data.get("project_type", "fixed-cost"),
            timeline=data.get("timeline", ""),
            status=data.get("status", "draft"),
            commission_model=data.get("commissionModel", "escrow"),
            created_by=user_id,
            updated_by=user_id,
        )

        db.add(new_project)
        db.commit()
        db.refresh(new_project)

        # ✅ Send email notifications in background
        subject = f"📢 New Project Posted: {new_project.project_name}"
        message = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 10px; padding: 20px;">
                <h2 style="color: #4F46E5; text-align: center;">🚀 A New Project is Waiting for You!</h2>
                <p>Hello <b>Agency Partner</b>,</p>
                <p>Thanks to your <b>Pro/Elite Subscription</b>, you are among the first to be notified about this opportunity on <b>NoMinnows</b>:</p>
                
                <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;"><b>Project</b></td>
                        <td style="padding: 8px; border: 1px solid #ddd;">{new_project.project_name}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;"><b>Budget</b></td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${new_project.min_budget:,.2f} - ${new_project.max_budget:,.2f}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;"><b>Type</b></td>
                        <td style="padding: 8px; border: 1px solid #ddd;">{new_project.project_type}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;"><b>Timeline</b></td>
                        <td style="padding: 8px; border: 1px solid #ddd;">{new_project.timeline or "Not specified"}</td>
                    </tr>
                </table>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="https://nominnows.com/projects/{new_project.id}" 
                       style="background: #4F46E5; color: #fff; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                        🔎 View Project
                    </a>
                </div>
                
                <p style="font-size: 14px; color: #666;">
                    This project notification is an exclusive benefit of your Pro/Elite subscription.
                    Stay ahead of the competition and win more high-value projects!
                </p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 12px; color: #999; text-align: center;">
                    You are receiving this email because you are subscribed to NoMinnows.  
                    <br>© {2025} NoMinnows – Connecting Agencies with Premium Projects
                </p>
            </div>
        </body>
        </html>
        """

        for email in suggested_agencies:
            background_tasks.add_task(send_email, subject, email, message)

        return f"✅ Project '{new_project.project_name}' posted successfully with ID {new_project.id}"

    except Exception as e:
        db.rollback()
        print("❌ Error posting project:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to post project: {str(e)}")


# function for get proposal count on perticular project 
def get_proposal_count_by_project(db, project_id):
    count = (
        db.query(func.count(Proposal.id))
        .outerjoin(Project, Proposal.project_id == Project.id)
        .filter(Project.id == project_id)
        .scalar()
    )
    return count or 0


# function for fetch the all projects
def fetch_all_projects(db: Session, filters: Dict[str, Any], current_user: Dict[str, Any]) -> Dict[str, Any]:
    CreatedByUser = aliased(User, name='created_by_user')
    UpdatedByUser = aliased(User, name='updated_by_user')

    user_id = current_user.get("id") if current_user else None
    role_id = current_user.get("role_id") if current_user else None  

    if user_id is None:
        return {"projects": []}

    base_query = None

    # ✅ Role-based query handling
    if role_id == 1:
        # Example: Company user → only see projects they created
        base_query = (
            db.query(Project, CreatedByUser, UpdatedByUser)
            .join(CreatedByUser, Project.created_by == CreatedByUser.id)
            .outerjoin(UpdatedByUser, Project.updated_by == UpdatedByUser.id)
            .filter(Project.created_by == user_id, Project.is_active == True)
            .order_by(desc(Project.id))
        )

    else:
        # ✅ Default for all other roles (role_id=2,3,4,5...)
        base_query = (
            db.query(Project, CreatedByUser, UpdatedByUser)
            .join(CreatedByUser, Project.created_by == CreatedByUser.id)
            .outerjoin(UpdatedByUser, Project.updated_by == UpdatedByUser.id)
            .filter(Project.is_active == True)
            .order_by(desc(Project.id))
        )

    # Aliased models for filtering
    aliased_models_for_filters = {
        "created_user": CreatedByUser,
        "updated_user": UpdatedByUser
    }

    # Apply filters
    query_with_filters = apply_filters(
        db=db,
        model=Project,
        query=base_query,
        filters=filters,
        search_fields=["project_name", "description"],
        aliased_models=aliased_models_for_filters
    )

    final_query = (
        query_with_filters
        .order_by(Project.id, desc(Project.created_at))
        .distinct(Project.id)
    )

    results = final_query.all()

    project_list = []
    for project, created_user, updated_user in results:
        proposal_count = get_proposal_count_by_project(db, project.id)
        project_list.append({
            "id": project.id,
            "project_name": project.project_name,
            "description": project.description,
            "tech_stack": project.tech_stack,
            "commission_model": project.commission_model,
            "min_budget": project.min_budget,
            "max_budget": project.max_budget,
            "region": project.region,
            "project_type": project.project_type,
            "timeline": str(project.timeline) if project.timeline else None,
            "status": project.status,
            "is_active": project.is_active,
            "proposal_count": proposal_count,
            "created_by": {
                "id": created_user.id,
                "name": created_user.user_name,
                "email": created_user.email
            } if created_user else None,
            "updated_by": {
                "id": updated_user.id,
                "name": updated_user.user_name,
                "email": updated_user.email
            } if updated_user else None,
            "created_at": project.created_at.isoformat() if project.created_at else None,
            "updated_at": project.updated_at.isoformat() if project.updated_at else None
        })

    return {"projects": project_list}


# function for get project by id
def get_project_by_id(project_id: int, db: Session, current_user: User):
    print('project_id in service ==<>', project_id)

    role_id = current_user.get("role_id") if current_user else None
    user_id = current_user.get("id") if current_user else None

    try:
        CreatedByUser = aliased(User)
        UpdatedByUser = aliased(User)

        # Fetch project with creator and updater
        result = (
            db.query(Project, CreatedByUser, UpdatedByUser)
            .join(CreatedByUser, Project.created_by == CreatedByUser.id)
            .outerjoin(UpdatedByUser, Project.updated_by == UpdatedByUser.id) 
            .filter(Project.id == project_id, Project.is_active == True)
            .first()
        )

        if not result:
            print(f"❌ Project with ID {project_id} not found.")
            return None

        project, created_user, updated_user = result
        
        print('project_d ==<<>>', project.id)

        proposals = proposals = (
            db.query(Proposal)
            .filter(Proposal.project_id == project.id)
            .options(
                joinedload(Proposal.created_user),
                joinedload(Proposal.updated_user),
            )
            .all()
        )
        proposal_data = [jsonable_encoder(p) for p in proposals]

        print("proposals ==<<>>", proposal_data)

        # Build base response
        response = {
            "id": project.id,
            "projectName": project.project_name,
            "description": project.description,
            "techStack": project.tech_stack,
            "min_budget": project.min_budget,
            "max_budget": project.max_budget,
            "project_type": project.project_type,
            "timeline": project.timeline,
            "region":project.region,
            "status": project.status,
            "commission_model": project.commission_model,
            "created_by": {
                "id": created_user.id,
                "name": created_user.user_name,
            },
            "updated_by": {
                "id": updated_user.id if updated_user else None,
                "name": updated_user.user_name if updated_user else None,
            },
            "created_at": project.created_at.isoformat() if project.created_at else None,
            "updated_at": project.updated_at.isoformat() if project.updated_at else None,
            "is_active": project.is_active,
            "proposals": proposal_data, 
        }

        if (role_id == 2):
            print("🔍 Checking proposal by agency:", user_id)

            proposal = (
                db.query(Proposal)
                .filter(
                    Proposal.project_id == project.id,
                    Proposal.created_by == user_id,
                    Proposal.is_active.is_(True)
                )
                .first()
            )

            if proposal:
                response["proposal_status"] = proposal.status
            else:
                response["proposal_status"] = "Unknown"

        return response

    except Exception as e:
        print(f"❌ Error in get_project_by_id: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch project: {str(e)}")

# function for update status of the project
def update_project_status(project_id: int, status: str, db: Session, current_user) -> dict:
    print(f"🔄 Updating project {project_id} status to '{status}'...")

    try:
        project = db.query(Project).filter(Project.id == project_id, Project.is_active == True).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        project.status = status
        project.updated_by = current_user.get("id") if current_user else None
        project.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(project)

        print(f"✅ Project {project_id} status updated to '{status}'.")
        return {"message": f"Project {project_id} status updated to '{status}'"}  # ✅ Return dict

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update project status: {str(e)}")


# function for delete project
def delete_project(project_id: int, db: Session) -> dict:
    print(f"🗑️ Deleting project with ID {project_id}...")

    try:
        project = db.query(Project).filter(Project.id == project_id, Project.is_active == True).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        project.is_active = False  
        db.commit()

        print(f"✅ Project {project_id} deleted successfully.")
        return {"message": f"Project {project_id} deleted successfully"}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete project: {str(e)}")
    

# function fo update project based on id
def update_project_service(project_id: int, data: dict, db: Session, current_user: User) -> dict:
    print('🔍 project_id:', project_id)
    print('📦 update data:', data)
    print('🙋‍♂️ current user:', current_user)

    try:
        project = db.query(Project).filter(Project.id == project_id, Project.is_active == True).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Optional: check ownership
        if project.created_by != current_user.get("id") if current_user else None:
            raise HTTPException(status_code=403, detail="You are not authorized to update this project.")

        # 🔁 Map frontend field names to model fields
        update_map = {
            "projectName": "project_name",
            "description": "description",
            "region": "region",
            "techStack": "tech_stack",
            "budget": "budget",
            "timeline": "timeline",
            "status": "status"
        }

        for frontend_key, model_field in update_map.items():
            if frontend_key in data:
                setattr(project, model_field, data[frontend_key])

        # Also update updated_by
        project.updated_by = current_user.get("id")

        db.commit()
        db.refresh(project)

        print(f"✅ Project {project_id} updated successfully.")
        return {"status": 200, "message": "Project updated successfully"}

    except Exception as e:
        db.rollback()
        print(f"❌ Error while updating project {project_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update project: {str(e)}")
