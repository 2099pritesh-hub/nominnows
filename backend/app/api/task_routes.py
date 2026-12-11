from fastapi import APIRouter, HTTPException, Depends, Request, status
from sqlalchemy.orm import Session
from  typing import List, Dict, Optional
from app.models.user_models import User
from app.core.database import get_db
from app.services.auth_service import get_authenticated_user
from app.schemas.task_schemas import (TaskCreate, TaskBasicOut, TitleUpdate, TaskStatusUpdate, TaskDescriptionUpdate, 
TaskOut, ReplyRequest, DueDatePayload, TaskPriorityUpdate)

from app.services.task_service import (create_project_task_service,
 fetch_tasks_for_project_service, update_task_title_service, update_task_status_service,
 update_task_description_service, get_task_by_id_service, add_comment_service, add_reply_to_comment_service,
 update_task_due_date_service, delete_task_service, update_priority_task_service)



# api router 

router = APIRouter()

@router.get("/fetch-tasks/{project_id}", response_model=List[TaskBasicOut])
async def get_project_tasks(
    project_id: int, 
    status: Optional[str] = None, 
    assignee: Optional[str] = None, 
    priority: Optional[str] = None, 
    search: Optional[str] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_authenticated_user)
):
    try:
        # Create a filters dictionary from the query parameters
        filters = {
            "status": status,
            "assignee": assignee,
            "priority": priority,
            "search": search,
        }
        
        result = await fetch_tasks_for_project_service(project_id, db, current_user, filters)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail) 



# route for create task
@router.post('/create/task')
async def create_project_task_routes( payload: TaskCreate, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        
        result = await create_project_task_service( payload, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)



# function for update task title
@router.put('/update/task/title/{task_id}')
async def update_task_title_route(task_id: int,data: TitleUpdate, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await update_task_title_service(task_id, data.title, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
   


# routes for update task status
@router.put('/update/task/status/{taskId}')
async def update_task_status_route(taskId: int,data: TaskStatusUpdate,db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await update_task_status_service(taskId, data.status, data.column_id, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    


# routes for update task description
@router.put('/update/task/description/{task_id}')
async def update_task_description_route(task_id: int,data: TaskDescriptionUpdate,db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await update_task_description_service(task_id, data.description,  db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    



# router for fetch task by id
@router.get("/tasks/{task_id}", response_model=TaskOut)
async def fetch_detailed_task_routes(task_id: int, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        result = await get_task_by_id_service(task_id, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


# router for post the comments on task
@router.post("/add/comment/{task_id}")
async def add_comment_route(task_id: int,payload: dict,db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    comment_text = payload.get("comment")
    try:
        result =  await add_comment_service(task_id, comment_text, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    


# routes for reply the comments
@router.post("/tasks/{task_id}/comments/{comment_id}/reply")
async def add_reply( task_id: int, comment_id: int, payload: ReplyRequest , db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result =  await add_reply_to_comment_service(task_id, comment_id, payload.reply_text, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)




# routes for update task due date
@router.put('/update/task/due-date/{task_id}')
async def update_task_due_date_route( task_id: int,payload: DueDatePayload, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    due_date = payload.due_date
    print('due_date ==<<<>>>', due_date)
    
    if not due_date:
        raise HTTPException(status_code=400, detail="Due date is required")

    try:
        result = await update_task_due_date_service(task_id, due_date, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    


@router.delete('/delete/task/{task_id}')
async def update_task_due_date_route( task_id: int, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):

    try:
        result = await delete_task_service(task_id, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    



@router.put('/update/task/priority/{task_id}')
async def update_priority_task_route( task_id: int, payload: TaskPriorityUpdate, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):

    try:
        result = await update_priority_task_service(task_id,payload.priority, db, current_user)
        return result
    except HTTPException as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


