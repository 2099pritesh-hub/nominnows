from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session
from  typing import List, Dict
from app.models.user_models import User
from app.core.database import get_db
from app.services.auth_service import get_authenticated_user
from app.schemas.kanban_schemas import KanbanColumnCreate, KanbanColumnOut, KanbanColumnListResponse, KanbanColumnUpdate
from app.models.kanban_models import KanbanColumn

from app.services.kanban_service import (create_kanban_columns_for_project_service,
fetch_kanban_columns_for_project_service,update_kanban_columns_for_project_service,delete_kanban_columns_for_project_service,
update_column_positions_service)



router = APIRouter()

# function for create new column
@router.post('/create/kanban-columns/{project_id}')
async def create_kanban_columns_for_project_routes(project_id: int,payload: KanbanColumnCreate,  db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:

        result = await create_kanban_columns_for_project_service(project_id, payload, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    


# function for fetch all coulmns for related project
@router.get('/kanban-columns/{project_id}', response_model=KanbanColumnListResponse)
async def get_kanban_columns( project_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result = await fetch_kanban_columns_for_project_service(project_id, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)




# function for update the column 
@router.put("/update/kanban-columns/{column_id}")
async def update_kanban_columns_for_project_routes( column_id: int,payload: KanbanColumnUpdate,db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await update_kanban_columns_for_project_service(column_id, payload, db, current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# routes for delete kanban column or move tasks to another column

@router.delete("/delete/kanban-columns/{column_id}")
async def delete_column(column_id: int, move_to_column: int, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result =  await delete_kanban_columns_for_project_service(
        column_id=column_id,
        move_to_column_id=move_to_column,
        db=db,
        current_user=current_user,
    )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
  

# function for fetch all coulmns for related project
@router.put("/update/kanban/column-positions")
async def update_column_positions_route( payload: Dict, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result = await update_column_positions_service(payload, db, current_user)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
