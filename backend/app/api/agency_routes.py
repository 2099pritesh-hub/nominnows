from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session
from app.services.agency_service import fetch_agency_dashboard, agency_profile_service, upadte_agency_profile_service, agency_stats_service
from app.models.user_models import User
from app.core.database import get_db
from app.services.auth_service import get_authenticated_user
from app.models.agency_models import Agency
from app.schemas.agency_schema import AgencyProfileOut, AgencyStatsResponse
from app.models.subscription_models import Subscription, SubscriptionHistory

router = APIRouter()



@router.get("/agency/dashboard")
def get_agency_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        projects = fetch_agency_dashboard(db, current_user)
        print('📊 Fetched projects:', projects)
        return projects
    except Exception as e:
        print("❌ Error fetching projects:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch projects: {str(e)}")
    




# routes for agency based on user id 
@router.get("/agency/profile/{user_id}", response_model=AgencyProfileOut)
def agency_profile_routes(user_id: int,db: Session = Depends(get_db)):
    data = agency_profile_service(user_id, db)
    return data


@router.put("/agency/profile-update/{user_id}")
def agency_profile_update_routes(user_id : int, data : dict, db : Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    result = upadte_agency_profile_service(user_id, data, db, current_user)
    return result
    





@router.get("/agency-stats", response_model=AgencyStatsResponse)
async def agency_stats_routes(db : Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result = await agency_stats_service(db, current_user)
        return result
    
    except Exception as e:
        print("❌ Error generating project description:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fecth stats: {str(e)}")