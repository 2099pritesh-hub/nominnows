from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.company_models import Company
from app.models.user_models import User
from app.schemas.company_schemas import (
    CompanyProfileUpdate,
    CompanyProfileOut,CompanyStatsResponse
)

from app.services.auth_service import get_authenticated_user
from app.services.company_services import company_profile_service, upadte_company_profile_service, company_stats_service


router = APIRouter()




# routes for company profile
@router.get("/company/profile/{user_id}", response_model=CompanyProfileOut)
def company_profile_routes(user_id: int,db: Session = Depends(get_db)):
    data = company_profile_service(user_id, db)
    return data


# routes for update company profile 

@router.put("/company/profile-update/{user_id}")
def company_profile_update_routes(user_id : int, data : dict, db : Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    result = upadte_company_profile_service(user_id, data, db, current_user)
    return result



@router.get("/company-stats", response_model=CompanyStatsResponse)
async def company_stats_routes(db : Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result = await company_stats_service(db, current_user)
        return result
    
    except Exception as e:
        print("❌ Error generating project description:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fecth stats: {str(e)}")