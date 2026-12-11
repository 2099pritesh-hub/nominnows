from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session

from app.schemas.common_schemas import (SidebarItemCreate, SidebarItemOut, SubMenuItemOut)
from app.models.sidebar_models import SidebarItem, SubMenuItem
from app.services.auth_service import get_authenticated_user
from app.models.user_models import User
from app.core.database import get_db
from app.services.common_service import get_sidebar_by_role, new_tech_service, get_all_techs
# api router 
router = APIRouter()

@router.get('/sidebar')
def sidebar_routes(db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    data = get_sidebar_by_role(db, current_user)
    return data 



@router.post("/new/tech-stack")
async def add_new_tech(payload: dict, db: Session = Depends(get_db)):
    """
    Add a new tech stack if it doesn't exist
    """
    try:
        result = await new_tech_service(payload, db)
        return result
    except Exception as e:
        print("❌ Error adding new tech:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to add new tech: {str(e)}")


@router.get("/all-tech")
async def fetch_all_techs(db: Session = Depends(get_db)):
    """
    Get all active tech stacks
    """
    try:
        return await get_all_techs(db)
    except Exception as e:
        print("❌ Error fetching tech stacks:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch tech stacks: {str(e)}")