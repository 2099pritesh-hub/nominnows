from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.role_schema import RoleCreate, RoleUpdate, RoleOut
from app.services.role_service import create_role, update_role, get_all_roles, get_role_by_id, delete_role



router = APIRouter()

# Create a role
@router.post("/create-roles", response_model=RoleOut, status_code=status.HTTP_201_CREATED)
def create_role(payload: RoleCreate, db: Session = Depends(get_db)):
    return create_role(role_name=payload.name, db=db)

# Get a role by ID
@router.get("/roles/{role_id}", response_model=RoleOut)
def get_role(role_id: int, db: Session = Depends(get_db)):
    return get_role_by_id(role_id=role_id, db=db)

# Get all roles
@router.get("/roles/", response_model=list[RoleOut])
def get_all_roles_route(db: Session = Depends(get_db)):
    return get_all_roles(db)





