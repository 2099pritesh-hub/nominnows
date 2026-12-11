# app/api/routes/auth.py
from fastapi import APIRouter, Depends, Request, status, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer
from app.core.database import get_db
from app.utils.jwt_token import decode_access_token
from app.models.user_models import User
from app.services.auth_service import register_service, login_service,get_authenticated_user,get_user_profile, get_agency_details

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

@router.get("/user-details")
def user_details_route(current_user: User = Depends(get_authenticated_user)):
    try:
        result = get_user_profile(current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@router.post("/register", status_code=201)
async def register_routes(request: Request, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    try:
        data = await request.json()
        result = await register_service(data, db, background_tasks)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login", status_code=200)
async def login_routes(request: Request, db: Session = Depends(get_db)):
    try:
        data = await request.json()
        result = login_service(data, db)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# fetch user details based on id @router.get("/users/{user_id}")@router.get("/users/{user_id}")
@router.get("/users/{user_id}")
async def agency_details_routes(user_id: int, db: Session = Depends(get_db)):
    try:
        result = await get_agency_details(user_id, db)
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))