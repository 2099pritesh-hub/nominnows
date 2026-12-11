import httpx
import json
from typing import List
from fastapi import HTTPException, status, BackgroundTasks
from typing import Dict, Any
from sqlalchemy.sql import and_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, aliased, joinedload
from sqlalchemy import func, extract
from datetime import datetime
from app.utils.email_utils import send_email
from app.core.database import get_db
from app.models.project_models import Project
from app.models.proposal_models import Proposal, Milestone
from app.models.subscription_models import Subscription
from app.models.user_models import User
from app.models.agency_models import Agency
from app.models.proposal_models import MilestoneStatus, Proposal
from app.models.notification_models import Notification
from app.schemas.proposal_schema import ProposalDetailResponse, MilestoneResponse, MilestoneUpdateSchema, ProposalMilestoneCreate, ProposalStatus, ProposalUpdateRequest


current_year = datetime.now().year
current_month = datetime.now().month



# format_proposal_to_html function formats the proposal data into HTML for better presentation
def format_proposal_to_html(proposal: Dict[str, Any]) -> str:
    def safe(val):
        return val if val else "N/A"

    html = f"""
    <h2>{safe(proposal.get('approach', {}).get('summary'))}</h2>
    """

    plan = proposal.get("approach", {}).get("plan", {})
    for step_key, step in plan.items():
        html += f"""
        <h3>Step: {safe(step.get('name'))}</h3>
        <p><strong>Description:</strong> {safe(step.get('description'))}</p>
        <p><strong>Importance:</strong> {safe(step.get('importance'))}</p>
        <p><strong>Timeline:</strong> {safe(step.get('timeline', {}).get('start'))} to {safe(step.get('timeline', {}).get('end'))}</p>
        <p><strong>Team:</strong> {safe(step.get('team'))}</p>
        """

        milestones = step.get("milestones", [])
        if milestones:
            html += "<ul><strong>Milestones:</strong>"
            for m in milestones:
                html += f"<li><strong>{safe(m.get('name'))}:</strong> {safe(m.get('timeline'))} – {safe(m.get('cost'))}</li>"
            html += "</ul>"

        similar_projects = step.get("similar_projects", [])
        if similar_projects:
            html += "<ul><strong>Similar Projects:</strong>"
            for sp in similar_projects:
                html += f"<li><strong>{safe(sp.get('name'))}:</strong> {safe(sp.get('description'))}</li>"
            html += "</ul>"

    html += "<h3>Technology Stack</h3><ul>"
    for tech in proposal.get("tech_stack", []):
        html += f"<li>{tech}</li>"
    html += "</ul>"

    html += "<h3>Timeline</h3><ul>"
    for phase in proposal.get("timeline", []):
        html += f"<li><strong>{safe(phase.get('phase'))}:</strong> {safe(phase.get('duration'))}</li>"
    html += "</ul>"

    budget = proposal.get("budget", {})
    html += f"""
    <h3>Budget</h3>
    <p><strong>Total:</strong> {safe(budget.get('total'))}</p>
    <ul>
    """
    for key, value in budget.get("allocation", {}).items():
        html += f"<li><strong>{key}:</strong> {value}</li>"
    html += "</ul>"

    html += "<h3>Milestones</h3><ul>"
    for m in proposal.get("milestones", []):
        html += f"<li><strong>{safe(m.get('name'))}:</strong> {safe(m.get('timeline'))} – {safe(m.get('estimated_cost'))}</li>"
    html += "</ul>"

    html += f"<h3>Team</h3><p>{safe(proposal.get('team'))}</p>"

    similar = proposal.get("similar_projects", [])
    if similar:
        html += "<h3>Similar Projects</h3><ul>"
        for sp in similar:
            html += f"<li><strong>{safe(sp.get('name'))}:</strong> {safe(sp.get('brief_description'))}</li>"
        html += "</ul>"

    return html


# This function generates a project proposal based on the provided project details. generateing ai from llama3 model
async def generate_proposal_based_project(project: Dict[str, Any]) -> Any:
    print("🔍 Generating proposal for project:", project)

    name = project.get("project_name") or project.get("title") or "Unnamed Project"
    description = project.get("description", "No description provided")
    budget = project.get("budget", "N/A")
    currency = project.get("currency", "USD")

    tech_stack = project.get("techStack", [])
    if not isinstance(tech_stack, list):
        tech_stack = [str(tech_stack)]
    skills = ", ".join(tech_stack) if tech_stack else "Not specified"

    prompt = f"""
        You are a senior proposal writer at a top-tier software agency. Your task is to generate a professional, structured project proposal that is ready for client presentation based on the following input:

        - Project Title: {name}
        - Description: {description}
        - Budget: {budget} {currency}
        - Required Skills: {skills}

        Your output must be a **valid JSON object only** — no explanations or markdown.

        Use the structure below **as a template only**. Replace all placeholder text with meaningful, realistic, project-specific content. Do not return generic or filler values.

        Structure to follow (replace all quoted values with real content):

        {{
          "approach": {{
            "summary": "...",
            "plan": {{
              "step1": {{
                "name": "...",
                "description": "...",
                "importance": "...",
                "timeline": {{
                  "start": "...",
                  "end": "..."
                }},
                "team": "...",
                "milestones": [
                  {{
                    "name": "...",
                    "timeline": "...",
                    "cost": "..."
                  }}
                ],
                "similar_projects": [
                  {{
                    "name": "...",
                    "description": "..."
                  }}
                ]
              }},
              "step2": {{
                "name": "...",
                "description": "...",
                "importance": "...",
                "timeline": {{
                  "start": "...",
                  "end": "..."
                }},
                "team": "...",
                "milestones": [
                  {{
                    "name": "...",
                    "timeline": "...",
                    "cost": "..."
                  }}
                ],
                "similar_projects": []
              }}
            }}
          }},
          "tech_stack": {tech_stack},
          "timeline": [
            {{ "phase": "Planning", "duration": "..." }},
            {{ "phase": "Design", "duration": "..." }},
            {{ "phase": "Development", "duration": "..." }},
            {{ "phase": "Testing", "duration": "..." }},
            {{ "phase": "Deployment", "duration": "..." }}
          ],
          "budget": {{
            "total": "{budget} {currency}",
            "allocation": {{
              "Planning": "...",
              "Design": "...",
              "Development": "...",
              "Testing": "...",
              "Deployment": "..."
            }}
          }},
          "milestones": [
            {{
              "name": "...",
              "timeline": "...",
              "estimated_cost": "..."
            }}
          ],
          "team": "...",
          "similar_projects": [
            {{
              "name": "...",
              "brief_description": "..."
            }}
          ]
        }}
        """

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": "llama3",
                    "prompt": prompt,
                    "stream": False
                },
                timeout=120
            )

            response.raise_for_status()
            content = await response.aread()
            decoded = content.decode("utf-8").strip()

            raw_text = decoded
            try:
                outer_json = json.loads(decoded)
                if isinstance(outer_json, dict) and "response" in outer_json:
                    raw_text = outer_json["response"].strip()
            except json.JSONDecodeError:
                pass

            start, end = raw_text.find('{'), raw_text.rfind('}')
            if start != -1 and end != -1:
                json_str = raw_text[start:end+1]
                try:
                    structured = json.loads(json_str)
                    print("✅ Successfully parsed proposal JSON.")
                    proposal_html = format_proposal_to_html(structured)
                    print('proposal_html ==<<<>>', proposal_html)
                    return proposal_html
                except json.JSONDecodeError as e:
                    print("❌ JSON parsing error:", e)
                    return {
                        "error": "Invalid JSON format returned by model",
                        "details": str(e),
                        "raw_output": json_str,
                        "full_response": raw_text
                    }
            else:
                return {"error": "No valid JSON object found", "raw_output": raw_text}

    except httpx.RequestError as e:
        return {"error": f"Connection error: {e}"}
    except httpx.HTTPStatusError as e:
        return {"error": f"HTTP error: {e.response.status_code}", "details": e.response.text}
    except Exception as e:
        return {"error": f"Unexpected error: {e}"}

# async def post_proposal_to_project(project_id: int, proposal: Dict[str, Any]) -> Dict[str, Any]: project_id, data, request, db, current_user
async def post_proposal_to_project( project_id: int, data: Dict[str, Any], db: Session, current_user: User, background_tasks: BackgroundTasks
) -> Proposal:
    print("📥 Received request to submit proposal for project ID:", project_id)
    print("👤 Current user:", current_user)

    user_id = current_user.get("id")
    content = data.get("content")

    if not content:
        raise HTTPException(status_code=400, detail="Proposal content is required.")

    try:
        # ✅ Check project exists
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found.")

        # ✅ Prevent duplicate proposal
        existing_proposal = db.query(Proposal).filter(
            Proposal.project_id == project_id,
            Proposal.created_by == user_id
        ).first()
        if existing_proposal:
            raise HTTPException(
                status_code=400,
                detail="You have already submitted a proposal for this project."
            )

        # ✅ Limit: Only 5 proposals allowed per project
        proposal_count = (
            db.query(func.count(Proposal.id))
            .filter(
                Proposal.project_id == project_id,
                Proposal.is_active == True
            )
            .scalar()
        )
        if proposal_count >= 5:
            raise HTTPException(
                status_code=400,
                detail="Proposal limit reached: maximum 5 proposals allowed per project."
            )

        # ✅ Agency's proposal count for current month
        agency_proposal_count = (
            db.query(func.count(Proposal.id))
            .filter(
                Proposal.is_active == True,
                Proposal.created_by == user_id,
                extract('year', Proposal.created_at) == current_year,
                extract('month', Proposal.created_at) == current_month
            )
            .scalar()
        )

        agency = db.query(Agency).filter(
            Agency.user_id == user_id, 
            Agency.is_active == True
        ).first()


        print('agency_id ==<<<>>', agency.id)
        subscription = db.query(Subscription).filter(
            Subscription.agency_id == agency.id
        ).first()
        print('subscription ==<<>>', subscription)

        # ✅ Restrict Free plan users
        if subscription is None or subscription.name == "Free":
            # ✅ Restrict Free users to 5 proposals/month
            if agency_proposal_count >= 5:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Proposal limit reached: Maximum 5 proposals allowed per month for Free plan. "
                        "Upgrade to Pro ($99/mo) for unlimited proposals or Elite ($249/mo) for additional benefits."
                    )
                )
        else:
            subscription_name = subscription.name
            print('subscription_name ==<<<>>', subscription_name)

            # ✅ Validate only allowed plans
            if subscription_name not in ["Pro", "Elite", "Free"]:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid subscription plan. Please contact support."
                )

        # ✅ Save Proposal
        proposal = Proposal(
            project_id=project_id,
            content=content,
            created_by=user_id,
            updated_by=user_id,
            status="Applied",
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(proposal)
        db.commit()
        db.refresh(proposal)

        # ✅ Create Notification
        notification = Notification(
            user_id=project.created_by,
            content=f"A new proposal has been submitted for project '{project.project_name}'.",
            project_id=project.id,
            proposal_id=proposal.id,
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(notification)
        db.commit()

        # ✅ Send Email Notification (Background)
        
        project_owner = db.query(User).filter(User.id == project.created_by).first()
        if project_owner and project_owner.email:
            subject = f"New Proposal for Your Project: {project.project_name}"
            body = f"""
            <h3>Hello {project_owner.user_name},</h3>
            <p>A new proposal has been submitted for your project <b>{project.project_name}</b>.</p>
            <p><b>Proposal Content:</b><br>{content}</p>
            <p>Login to your account to review the proposal.</p>
            <br>
            <p>Regards,<br><b>Atlantick Solutions</b></p>
            """
            background_tasks.add_task(send_email, subject, project_owner.email, body)

        return proposal

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        print("❌ Unexpected error while posting proposal:", str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected error: {str(e)}"
        )

# fecth proposal by id only 
async def fetch_proposal_by_id(proposal_id: int, db: Session) -> ProposalDetailResponse:    
    try:
        # Aliases for user joins
        project_creator = aliased(User)
        proposal_creator = aliased(User)

        result = (
            db.query(
                Proposal.id.label("proposal_id"),
                Project.id.label("project_id"),
                Project.project_name.label("project_name"),
                Project.tech_stack,
                Project.min_budget,
                Project.max_budget,
                Project.project_type,
                Project.timeline,
                Project.status.label("project_status"),
                Project.commission_model.label("commission_model"),
                Project.description.label("project_description"),
                Project.created_by.label("project_created_by"),
                Project.created_at.label("project_created_at"),
                Proposal.status.label("proposal_status"),
                Proposal.content.label("proposal_content"),
                project_creator.user_name.label("company_name"),
                proposal_creator.user_name.label("agency_name"),

                Proposal.id.label("id"),
                Proposal.status.label("status"),
                Proposal.content.label("content"),
                Proposal.timeline.label("timeline"),
                Proposal.cost,
                Proposal.created_by.label("created_by"),
                Proposal.updated_by.label("updated_by"),
                Proposal.created_at.label("created_at"),
                Proposal.updated_at.label("updated_at"),
            )
            .join(Project, Proposal.project_id == Project.id)
            .join(project_creator, Project.created_by == project_creator.id)
            .join(proposal_creator, Proposal.created_by == proposal_creator.id)
            .filter(
                Proposal.id == proposal_id,
                Project.is_active.is_(True),
                Proposal.is_active.is_(True),
                project_creator.is_active.is_(True)
            )
            .first()
        )

        if not result:
            raise HTTPException(status_code=404, detail="Proposal not found")

        # Convert result row to dict
        proposal_dict = result._asdict()

        # 🔍 Fetch milestones (optional)
        proposal_with_milestones = db.query(Proposal).options(
            joinedload(Proposal.milestones)
        ).filter(Proposal.id == proposal_id).first()

        if proposal_with_milestones and proposal_with_milestones.milestones:
            proposal_dict["milestones"] = [
                MilestoneResponse.from_orm(m) for m in proposal_with_milestones.milestones
            ]
        else:
            proposal_dict["milestones"] = None  # or [] if you prefer

        return ProposalDetailResponse(**proposal_dict)

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching proposal: {str(e)}")
        raise HTTPException(status_code=500, detail="Unexpected error occurred while fetching proposal")

# function for fetch proposal based on project id 
async def fetch_proposal_by_project_id(project_id: int, db: Session) -> ProposalDetailResponse:
    
    try:
        # Aliases for users
        project_creator = aliased(User)
        proposal_creator = aliased(User)

        result = (
            db.query(
                Proposal.id.label("proposal_id"),
                Project.id.label("project_id"),
                Project.project_name.label("project_name"),
                Project.tech_stack,
                Project.budget,
                Project.timeline,
                Project.status.label("project_status"),
                Project.description.label("project_description"),
                Project.created_by.label("project_created_by"),
                Project.created_at.label("project_created_at"),
                Proposal.status.label("proposal_status"),
                Proposal.content.label("proposal_content"),
                project_creator.user_name.label("company_name"),
                proposal_creator.user_name.label("agency_name"),

                # Base fields (optional for frontend convenience)
                Proposal.created_by,
                Proposal.updated_by,
                Proposal.created_at,
                Proposal.updated_at,
                Proposal.status
            )
            .join(Project, Proposal.project_id == Project.id)
            .join(project_creator, Project.created_by == project_creator.id)
            .join(proposal_creator, Proposal.created_by == proposal_creator.id)
            .filter(
                and_(
                    Proposal.project_id == project_id,
                    Project.is_active.is_(True),
                    Proposal.is_active.is_(True),
                    project_creator.is_active.is_(True)
                )
            )
            .first()
        )

        if not result:
            raise HTTPException(status_code=404, detail="Proposal not found")

        return ProposalDetailResponse(**result._asdict())

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching proposal: {str(e)}")
        raise HTTPException(status_code=500, detail="Unexpected error occurred while fetching proposal")


# service for agency proposals
async def fetch_submitted_agency_proposals(db: Session, current_user: User) -> List[dict]:
    try:
        project_creator = aliased(User)
        proposal_creator = aliased(User)

        user_id = current_user.get("id") if current_user else None

        results = (
            db.query(
                Proposal.id.label("proposal_id"),
                Project.id.label("project_id"),
                Project.project_name.label("project_name"),
                Project.tech_stack,
                Project.max_budget,
                Project.min_budget,
                Project.timeline,
                Project.status.label("project_status"),
                Project.description.label("project_description"),
                Project.created_by.label("project_created_by"),
                Project.created_at.label("project_created_at"),
                Proposal.status.label("proposal_status"),
                Proposal.content.label("proposal_content"),
                project_creator.user_name.label("company_name"),
                proposal_creator.user_name.label("agency_name"),
                Proposal.id.label("id"),
                Proposal.status.label("status"),
                Proposal.content.label("content"),
                Proposal.created_by.label("created_by"),
                Proposal.updated_by.label("updated_by"),
                Proposal.created_at.label("created_at"),
                Proposal.updated_at.label("updated_at"),
            )
            .join(Project, Proposal.project_id == Project.id)
            .join(project_creator, Project.created_by == project_creator.id)
            .join(proposal_creator, Proposal.created_by == proposal_creator.id)
            .filter(
                Proposal.created_by == user_id,
                Proposal.is_active.is_(True),
                Project.is_active.is_(True),
            )
            .order_by(Proposal.created_at.desc())
            .all()
        )


        if not results:
            raise HTTPException(status_code=200, detail="No proposals submitted yet.")

        # Add dynamic message
        proposals_with_message = []
        for row in results:
            row_dict = row._asdict()
            project_name = row_dict.get("project_name", "Unknown Project")
            row_dict["message"] = f"You submitted a proposal for the '{project_name}' project"
            proposals_with_message.append(row_dict)


        
        print('proposals_with_message ==<<>>', proposals_with_message)

        return [dict(p) for p in proposals_with_message]

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Unexpected error in fetch_submitted_agency_proposals: {e}")
        raise HTTPException(status_code=500, detail="Error fetching agency proposals.")


# function for update proposal status from company endfrom fastapi import BackgroundTasks
async def update_proposal_status_service(
    proposal_id: int,
    status: str,
    db: Session,
    current_user: User,
    background_tasks: BackgroundTasks
):
    user_id = current_user.get("id")
    user_name = current_user.get("user_name")
    role_id = current_user.get("role_id")

    if not status:
        raise HTTPException(status_code=400, detail="Missing status value")

    # Fetch proposal
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    # Update selected proposal
    proposal.status = status
    proposal.updated_by = user_id
    db.commit()
    db.refresh(proposal)

    # Fetch associated project
    project = db.query(Project).filter(Project.id == proposal.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # ✅ Reject all other proposals if this one is hired/accepted
    if status in ["Hired", "Accepted"]:
        project_proposals = (
            db.query(Proposal)
            .filter(
                Proposal.project_id == proposal.project_id,
                Proposal.id != proposal.id  # exclude the hired one
            )
            .all()
        )
        for pr in project_proposals:
            pr.status = "Rejected"
            pr.updated_by = user_id
        db.commit()

    # Notifications + Emails
    notification = None
    email_to = None
    email_subject = None
    email_body = None

    if role_id == 2:  # Agency updating → notify Company
        if project.created_by:
            notification = Notification(
                user_id=project.created_by,
                content=f"Agency '{user_name}' updated the proposal for your project '{project.project_name}' to '{status}'.",
                project_id=proposal.project_id,
                proposal_id=proposal.id,
                is_read=False,
                created_at=datetime.utcnow()
            )

            project_owner = db.query(User).filter(User.id == project.created_by).first()
            if project_owner and project_owner.email:
                email_to = project_owner.email
                email_subject = f"Proposal Update for Project: {project.project_name}"
                email_body = f"""
                <h3>Hello {project_owner.user_name},</h3>
                <p>The agency <b>{user_name}</b> has updated the proposal for your project <b>{project.project_name}</b>.</p>
                <p><b>New Status:</b> {status}</p>
                <p>Login to your account to view more details.</p>
                <br>
                <p>Regards,<br><b>Atlantick Solutions</b></p>
                """

    elif role_id == 1:  # Company updating → notify Agency
        if proposal.created_by:
            notification = Notification(
                user_id=proposal.created_by,
                content=f"Your proposal for project '{project.project_name}' was marked as '{status}' by the company '{user_name}'.",
                project_id=proposal.project_id,
                proposal_id=proposal.id,
                is_read=False,
                created_at=datetime.utcnow()
            )

            agency_user = db.query(User).filter(User.id == proposal.created_by).first()
            if agency_user and agency_user.email:
                email_to = agency_user.email
                email_subject = f"Your Proposal Status Updated - {project.project_name}"
                email_body = f"""
                <h3>Hello {agency_user.user_name},</h3>
                <p>Your proposal for the project <b>{project.project_name}</b> has been updated by the company <b>{user_name}</b>.</p>
                <p><b>New Status:</b> {status}</p>
                <p>Login to your account to view more details.</p>
                <br>
                <p>Regards,<br><b>Atlantick Solutions</b></p>
                """

    # Save notification
    if notification:
        db.add(notification)
        db.commit()

    # Queue email
    if email_to and email_subject and email_body:
        background_tasks.add_task(send_email, email_subject, email_to, email_body)

    return {"status": 200, "message": f"Proposal marked as '{status}' successfully"}

# function for fetch company proposal for related project 
async def fetch_company_proposals_for_project(db: Session, current_user: User) -> List[dict]:
    try:
        project_creator = aliased(User)
        proposal_creator = aliased(User)

        user_id = current_user.get("id") if current_user else None
        print('user_id ==<<<>>', user_id)

        results = (
            db.query(
                Proposal.id.label("proposal_id"),
                Project.id.label("project_id"),
                Project.project_name.label("project_name"),
                Project.commission_model.label("commission_model"),
                Project.tech_stack,
                Project.min_budget,
                Project.max_budget,
                Project.project_type,
                Project.timeline,
                Project.status.label("project_status"),
                Project.description.label("project_description"),
                Project.created_by.label("project_created_by"),
                Project.created_at.label("project_created_at"),
                Proposal.status.label("proposal_status"),
                Proposal.content.label("proposal_content"),
                project_creator.user_name.label("company_name"),
                proposal_creator.user_name.label("agency_name"),
                Proposal.created_by.label("created_by"),
                Proposal.updated_by.label("updated_by"),
                Proposal.created_at.label("created_at"),
                Proposal.updated_at.label("updated_at"),
            )
            .join(Project, Proposal.project_id == Project.id)
            .join(project_creator, Project.created_by == project_creator.id)
            .join(proposal_creator, Proposal.created_by == proposal_creator.id)
            .filter(
                Project.created_by == user_id,
                Proposal.is_active.is_(True),
                Project.is_active.is_(True),
            )
            .order_by(Proposal.created_at.desc())
            .all()
        )

        print('results ==<<<>>', results)

        if not results:
            raise HTTPException(status_code=200, detail="No proposals submitted yet.")

        proposals_with_message = []
        for row in results:
            row_dict = row._asdict()
            project_name = row_dict.get("project_name", "Unknown Project")
            agency_name = row_dict.get("agency_name", "Unknown Agency")
            row_dict["message"] = f"{agency_name} submitted a proposal for the '{project_name}' project"
            proposals_with_message.append(row_dict)

        return proposals_with_message

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Unexpected error in fetch_company_proposals_for_project: {e}")
        raise HTTPException(status_code=500, detail="Error fetching agency proposals.")


# function for updated the proposal 
def update_proposal_service( proposal_id: int, data: ProposalUpdateRequest, db: Session,  current_user,  background_tasks: BackgroundTasks):
    try:
        # Debug: Print incoming data
        update_data = data.dict(exclude_unset=True)
        print('📦 Raw data from frontend:', update_data)
        print('👤 Current user:', current_user)

        # Extract user info
        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id
        user_name = current_user.get("user_name", "Unknown") if isinstance(current_user, dict) else getattr(current_user, "user_name", "Unknown")
        role_id = current_user.get("role_id") if isinstance(current_user, dict) else current_user.role_id

        print(f'🔐 Auth Info - UserID: {user_id}, RoleID: {role_id}, UserName: {user_name}')

        if not proposal_id:
            raise HTTPException(status_code=400, detail="Proposal ID is required")

        if not hasattr(data, 'project_id') or not data.project_id:
            raise HTTPException(status_code=400, detail="Project ID is required in update data")

        # Fetch proposal
        proposal = db.query(Proposal).filter(
            Proposal.id == proposal_id,
            Proposal.is_active.is_(True)
        ).first()

        if not proposal:
            raise HTTPException(status_code=404, detail="Proposal not found or inactive")

        # Fetch associated project
        project = db.query(Project).filter(
            Project.id == data.project_id,
            Project.is_active.is_(True)
        ).first()

        if not project:
            raise HTTPException(status_code=404, detail="Associated project not found or inactive")

        # Authorization check
        is_agency_owner = proposal.created_by == user_id
        is_client_owner = project.created_by == user_id

        if not (is_agency_owner or is_client_owner):
            raise HTTPException(status_code=403, detail="You are not authorized to update this proposal")

        # Update fields
        update_fields = {
            'content': data.content,
            'project_id': data.project_id,
            'updated_by': user_id,
            'updated_at': datetime.utcnow()
        }

        if data.status:
            if data.status not in [s.value for s in ProposalStatus]:
                raise HTTPException(status_code=400, detail="Invalid proposal status")
            update_fields['status'] = data.status

        if data.cost is not None:
            try:
                update_fields['cost'] = float(data.cost)
            except (ValueError, TypeError):
                raise HTTPException(status_code=400, detail="Cost must be a valid number")

        if data.timeline is not None:
            update_fields['timeline'] = str(data.timeline)

        for field, value in update_fields.items():
            setattr(proposal, field, value)

        # Handle milestones if provided
        if hasattr(data, 'milestones') and data.milestones:
            print('🔄 Processing milestones...')
            agency = db.query(Agency).filter(
                Agency.user_id == user_id,
                Agency.is_active == True
            ).first()

            if not agency:
                raise HTTPException(status_code=404, detail="Active agency not found.")

            for milestone_data in data.milestones:
                milestone = Milestone(
                    **milestone_data.dict(),
                    proposal_id=proposal_id,
                    agency_id=agency.id,
                    created_by=user_id
                )
                db.add(milestone)

        # Notification & Email
        recipient_id, recipient_email, notify_msg, email_subject, email_body = None, None, "", "", ""

        if role_id == 2:  # Agency updating
            recipient_id = project.created_by
            recipient_email = project.owner.email if hasattr(project, "owner") and project.owner else None
            notify_msg = f"Agency '{user_name}' updated proposal for project '{project.project_name}'"
            email_subject = f"Proposal Update for Project '{project.project_name}'"
            email_body = f"Dear Client,\n\nAgency '{user_name}' has updated the proposal for your project '{project.project_name}'.\n\nRegards,\nNoMinnows"

        elif role_id == 1:  # Client updating
            recipient_id = proposal.created_by
            recipient_email = proposal.creator.email if hasattr(proposal, "creator") and proposal.creator else None
            notify_msg = f"Client '{user_name}' updated your proposal for project '{project.project_name}'"
            email_subject = f"Your Proposal Update on Project '{project.project_name}'"
            email_body = f"Dear Agency,\n\nClient '{user_name}' has updated your proposal for project '{project.project_name}'.\n\nRegards,\nNoMinnows"

        else:
            raise HTTPException(status_code=400, detail="Invalid user role")

        # Save DB notification
        notification = Notification(
            user_id=recipient_id,
            content=notify_msg,
            project_id=project.id,
            proposal_id=proposal.id,
            is_read=False,
            created_at=datetime.utcnow()
        )

        db.add(notification)
        db.commit()
        db.refresh(proposal)

        # Trigger email in background
        if recipient_email:
            background_tasks.add_task(send_email, email_subject, recipient_email, email_body)

        print('✅ Update successful')
        return {
            "success": True,
            "message": "Proposal updated successfully",
            "data": {
                "proposal_id": proposal.id,
                "project_id": proposal.project_id,
                "status": proposal.status,
                "updated_at": proposal.updated_at
            }
        }

    except HTTPException as http_exc:
        print(f'❌ HTTP Error: {http_exc.detail}')
        raise http_exc
    except Exception as e:
        db.rollback()
        print(f'🔥 Unexpected error: {str(e)}')
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {str(e)}")

# function for add new milstone for payment
async def create_proposal_milstone_service( proposal_id: int, payload: ProposalMilestoneCreate, db: Session, current_user: User, background_tasks: BackgroundTasks
):
    user_id = current_user.get("id")
    user_name = current_user.get("user_name")
    role_id = current_user.get("role_id")

    agency = db.query(Agency).filter(Agency.user_id == user_id, Agency.is_active == True).first()
    if not agency:
        raise HTTPException(status_code=404, detail="Agency not found")


    # check proposal exists
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    
    project = db.query(Project).filter(Project.id == proposal.project_id, Project.is_active == True).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    

    # create milestone
    milestone = Milestone(
        proposal_id=proposal_id,
        name=payload.name,
        description=payload.description,
        amount=payload.amount,
        due_date=payload.due_date,
        status=payload.status,
        created_by=user_id,
        agency_id=agency.id,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )

    db.add(milestone)
    db.commit()
    db.refresh(milestone)


    # send notification & email
    recipient_id, notify_msg, email_subject, email_body, recipient_email = None, None, None, None, None

    if role_id == 2:  # Agency -> notify Client
        recipient_id = proposal.created_by
        notify_msg = f"Agency '{user_name}' created a new milestone '{milestone.name}' for project  '{project.project_name}'. proposal"
        email_subject = f"New Milestone Created - {milestone.name}"
        email_body = f"""
        Hello,

        Agency '{user_name}' has created a new milestone for your project '{project.project_name}'.
        Milestone: {milestone.name}
        Amount: {milestone.amount}
        Due Date: {milestone.due_date}

        Regards,
        NoMinnows Team
        """

        recipient = db.query(User).filter(User.id == proposal.created_by).first()
        if recipient:
            recipient_email = recipient.email

  
    # Save notification
    if recipient_id and notify_msg:
        notification = Notification(
            user_id=recipient_id,
            content=notify_msg,
            proposal_id=proposal.id,
            milestone_id=milestone.id,
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(notification)
        db.commit()

    # send email async
    if recipient_email:
        print('recipient_email ==<<<>>', recipient_email)
        # recipient_email
        background_tasks.add_task(send_email, email_subject, "ankit.mishra@atlanticksolutions.com", email_body)

    return {
        "status": 201,
        "message": "Milestone created successfully",
        "data": milestone
    }

# Function: Update Milestone Status
async def updated_milestone_status_service(
    mileStone_id: int,
    status: str,
    comments: str,
    db: Session,
    current_user: User,
    background_tasks: BackgroundTasks
):
    user_id = current_user.get("id")
    user_name = current_user.get("user_name")
    role_id = current_user.get("role_id")

    print('comments ==<<>>', comments)
    print('status :::', status)

    if not status:
        raise HTTPException(status_code=400, detail="Missing status value")

    # Fetch milestone
    milestone = db.query(Milestone).filter(Milestone.id == mileStone_id).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")

    # ✅ Update milestone
    milestone.status = status
    if comments:  # only update if user sent a comment
        milestone.comments = comments
    milestone.updated_by = user_id
    milestone.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(milestone)

    # Fetch proposal & project
    proposal = db.query(Proposal).filter(Proposal.id == milestone.proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    project = db.query(Project).filter(Project.id == proposal.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Notification + Email logic
    recipient_id, notify_msg, email_subject, email_body, recipient_email = None, None, None, None, None

    # Client → notify Agency via Email
    if role_id == 1: 
        recipient_id = proposal.created_by

        # ✅ Add comments in notification if provided
        notify_msg = (
            f"Client '{user_name}' updated milestone for project '{project.project_name}' "
            f"to '{status}'."
        )
        if comments:
            notify_msg += f" Comment: {comments}"

        # ✅ Add comments in email
        comments_text = f"\n\nComment:\n{comments}" if comments else ""

        email_subject = f"Milestone Status Changed - Project '{project.project_name}'"
        email_body = f"""
        Hello,

        The company '{user_name}' has updated the milestone for your proposal on project '{project.project_name}'.

        Current milestone status: {status}.
        {comments_text}

        Regards,  
        NoMinnows Team
        """

        recipient = db.query(User).filter(User.id == proposal.created_by).first()
        if recipient:
            recipient_email = recipient.email

    # Save notification
    if recipient_id and notify_msg:
        notification = Notification(
            user_id=recipient_id,
            content=notify_msg,
            project_id=project.id,
            proposal_id=proposal.id,
            milestone_id=milestone.id,
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(notification)
        db.commit()

    # ✅ Schedule email in background
    if recipient_email:
        background_tasks.add_task(send_email, email_subject, recipient_email, email_body)

    return {
        "status": 200,
        "message": f"Milestone updated to '{status}' successfully",
        "data": {
            "milestone_id": milestone.id,
            "proposal_id": proposal.id,
            "project_id": project.id,
            "status": milestone.status,
            "comments": milestone.comments  
        }
    }

# Function: Update Milestone (fields like title, due_date, amount)
async def update_milestone_service( milestone_id: int,milestone_data: MilestoneUpdateSchema,db: Session,current_user: User, background_tasks: BackgroundTasks):
    user_id = current_user.get("id")
    user_name = current_user.get("user_name")
    role_id = current_user.get("role_id")

    milestone = db.query(Milestone).filter(Milestone.id == milestone_id).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    
    # Update milestone fields
    milestone.name = milestone_data.name 
    milestone.description = milestone_data.description
    milestone.amount = milestone_data.amount 
    milestone.due_date = milestone_data.due_date 
    milestone.status = MilestoneStatus.PENDING
    milestone.updated_by = user_id
    milestone.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(milestone)

    # Fetch proposal & project
    proposal = db.query(Proposal).filter(Proposal.id == milestone.proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")

    project = db.query(Project).filter(Project.id == proposal.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Notification + Email logic
    recipient_id, notify_msg, email_subject, email_body, recipient_email = None, None, None, None, None

    if role_id == 2:  # Agency → notify Client
        recipient_id = project.created_by
        notify_msg = f"Agency '{user_name}' updated a milestone in project '{project.project_name}'."
        email_subject = f"Milestone Updated in Project '{project.project_name}'"
        email_body = f"""
        Hello,

        Agency '{user_name}' has updated a milestone in your project '{project.project_name}'.
        Milestone Title: {milestone.name}
        Amount: {milestone.amount}
        Deadline: {milestone.due_date}

        Regards,
        NoMinnows Team
        """

        recipient = db.query(User).filter(User.id == project.created_by).first()
        if recipient:
            recipient_email = recipient.email

   
    # Save notification
    if recipient_id and notify_msg:
        notification = Notification(
            user_id=recipient_id,
            content=notify_msg,
            project_id=project.id,
            proposal_id=proposal.id,
            milestone_id=milestone.id,
            is_read=False,
            created_at=datetime.utcnow()
        )
        db.add(notification)
        db.commit()

    # ✅ Schedule email in background
    if recipient_email:
        # recipient_email
        background_tasks.add_task(send_email, email_subject, recipient_email, email_body)

    return {
        "status": 200,
        "message": "Milestone updated successfully",
        "data": {
            "milestone_id": milestone.id,
            "proposal_id": proposal.id,
            "project_id": project.id,
            "name": milestone.name,
            "amount": milestone.amount,
            "due_date": milestone.due_date
        }
    }
