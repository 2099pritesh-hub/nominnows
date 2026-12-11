from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session
from app.models.user_models import User
from app.core.database import get_db
from app.services.auth_service import get_authenticated_user
from app.schemas.admin_schemas import AdminStatsResponse

from app.services.admin_service import admin_stats_service
router = APIRouter()

@router.get("/admin-stats", response_model=AdminStatsResponse)
async def admin_stats_routes(db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result = await admin_stats_service(db,current_user)
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, details=f"Failed to laod admin status {str(e)}")