from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException
from typing import Dict, Any
from app.models.sidebar_models import SidebarItem, SubMenuItem
from app.models.user_models import User
from app.models.project_models import Project
from app.models.proposal_models import Proposal
from app.models.common_models import TechStack
from app.schemas.common_schemas import SidebarItemOut, SubMenuItemOut
import logging
from sqlalchemy.exc import SQLAlchemyError





# function for fetch sidebar menu and submen
def get_sidebar_by_role(db: Session, current_user: User):
    try:
        user_id = current_user.get('id') if current_user else None
        role_id = current_user.get("role_id") if current_user else None
        if role_id is None:
            return {"status": 400, "message": "Missing role_id in user"}

        # ✅ Base Sidebar Items
        sidebar_items = (
            db.query(SidebarItem)
            .filter(SidebarItem.role_id == role_id, SidebarItem.is_active == True)
            .all()
        )
        sidebar_output = [SidebarItemOut.from_orm(item) for item in sidebar_items]

        # ✅ Proposal Query
        proposals_query = db.query(Proposal).filter(Proposal.is_active == True)

        if role_id == 1:  # Company
            company_projects = (
                db.query(Project.id)
                .filter(Project.created_by == user_id, Project.is_active == True)
                .subquery()
            )
            proposals_query = proposals_query.filter(
                Proposal.project_id.in_(company_projects), Proposal.status != "Applied"
            )

        elif role_id == 2:  # Agency
            proposals_query = proposals_query.filter(Proposal.created_by == user_id)

        elif role_id == 3:  # Admin -> all proposals visible
            pass  

        proposals = proposals_query.all()

        # ✅ Submenus
        kanban_submenus = []
        communication_submenus = []
        added_usernames = set()

        for prop in proposals:
            user_name = "Unknown User"

            if role_id == 1:  # Company view → agency names
                user = db.query(User).filter(User.id == prop.created_by).first()
                if user:
                    user_name = user.user_name

            elif role_id == 2:  # Agency view → company names
                project = db.query(Project).filter(Project.id == prop.project_id).first()
                if project:
                    company = db.query(User).filter(User.id == project.created_by).first()
                    if company:
                        user_name = company.user_name

            elif role_id == 3:  # Admin -> show ALL registered users
                all_users = db.query(User).filter(User.is_active == True).all()
                for user in all_users:
                    if user.user_name not in added_usernames:
                        communication_submenus.append(
                            SubMenuItemOut(
                                id=user.id,
                                name=user.user_name,
                                path="/messages",
                                is_active=True,
                            )
                        )
                        added_usernames.add(user.user_name)

            # ✅ Kanban (only for Hired + escrow projects)
            if prop.status == "Hired":
                project = db.query(Project).filter(
                    Project.id == prop.project_id, Project.commission_model == "escrow"
                ).first()
                if project:
                    kanban_submenus.append(
                        SubMenuItemOut(
                            id=prop.id,
                            name=f"{project.project_name} Kanban",
                            path=f"/kanban/{prop.project_id}",
                            is_active=True,
                        )
                    )

            # ✅ Communication (dedup by username)
            if user_name not in added_usernames:
                communication_submenus.append(
                    SubMenuItemOut(
                        id=prop.id,
                        name=user_name,
                        path="/messages",
                        is_active=True,
                    )
                )
                added_usernames.add(user_name)

        # ✅ Append Kanban
        if kanban_submenus:
            sidebar_output.append(
                SidebarItemOut(
                    id=9991,
                    name="Kanban Board",
                    path=None,
                    icon="FolderKanban",
                    has_submenu=True,
                    is_active=True,
                    submenu_items=kanban_submenus,
                )
            )

        # ✅ Append Communication
        if communication_submenus:
            sidebar_output.append(
                SidebarItemOut(
                    id=9992,
                    name="Communication",
                    path=None,
                    icon="MessageSquare",
                    has_submenu=True,
                    is_active=True,
                    submenu_items=communication_submenus,
                )
            )

        return {
            "status": 200,
            "message": "Sidebar retrieved successfully",
            "data": sidebar_output,
        }

    except SQLAlchemyError as db_err:
        logging.error(f"Database error while fetching sidebar: {db_err}")
        raise HTTPException(status_code=500, detail="Database error occurred.")
    except Exception as e:
        logging.error(f"Unexpected error in sidebar service: {e}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred.")


async def new_tech_service(payload: dict, db: Session):
    print('payload ==<<<>', payload)
    tech_name = payload.get("tech_name")
    if not tech_name:
        raise HTTPException(status_code=400, detail="Tech name is required")

    # ✅ Check if already exists
    existing = db.query(TechStack).filter(TechStack.tech_name.ilike(tech_name)).first()
    if existing:
        return {"status": 200, "message": "Tech stack already exists", "tech": existing.tech_name}

    # ✅ Create new tech stack
    new_tech = TechStack(tech_name=tech_name)
    db.add(new_tech)
    db.commit()
    db.refresh(new_tech)

    return {"status": 201, "message": "Tech stack added successfully", "tech": new_tech.tech_name}


async def get_all_techs(db: Session):
    techs = db.query(TechStack).filter(TechStack.is_active == True).all()
    return [{"id": t.id, "tech_name": t.tech_name} for t in techs]