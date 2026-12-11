from fastapi import HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, Any, Optional
from copy import deepcopy
from sqlalchemy import inspect
from app.models.kanban_models import KanbanColumn
from app.models.project_models import Project
from app.models.task_models import Task
from app.schemas.task_schemas import TaskCreate, TaskBasicOut, TitleUpdate
from app.models.user_models import User 

from app.utils.generic_filter import apply_filters



async def create_project_task_service(  payload: TaskCreate, db: Session, current_user: dict):
    print('payload  for create task ==<<<>>', payload)
    user_id = current_user.get('id') if current_user else None
    print('user_id ==<<<<>>', user_id)

    try:
        # ✅ Check if column exists
        column = db.query(KanbanColumn).filter(
            KanbanColumn.id == payload.column_id,
            KanbanColumn.is_active == True
        ).first()

        if not column:
            raise HTTPException(status_code=404, detail="Column not found")
        

        print('column name ==<<<<>>', column.column_name)

        # ✅ Check if project exists
        project = db.query(Project).filter(
            Project.id == payload.project_id,
            Project.is_active == True
        ).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # ✅ Create the Task
        task = Task(
            title=payload.title,
            description=payload.description,
            priority=payload.priority,
            due_date=payload.due_date,
            assignee=payload.assignee,
            tags=payload.tags,
            column_id=payload.column_id,
            status=column.column_name,  
            project_id=payload.project_id,
            created_by=user_id,
            updated_by=user_id,
            is_active=True,
            created_at=datetime.utcnow(),
        )

        db.add(task)
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task created successfully",
            "id": task.id,
            "title": task.title,
            "code": task.code if hasattr(task, "code") else f"KAN-{task.id}",  # optional
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create task: {str(e)}"
        )



async def fetch_tasks_for_project_service(project_id: int, db: Session, current_user: dict, filters: Dict[str, Any]):
    try:
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.is_active == True
        ).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Start with a base query
        query = db.query(Task).filter(
            Task.project_id == project_id,
            Task.is_active == True
        )
        
        # Apply filters using the utility function
        query = apply_filters(db, Task, query, filters, search_fields=['title', 'description', 'assignee'])
        
        tasks = query.all()

        return tasks  

    except Exception as e:
        print(f"❌ Error fetching tasks: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch tasks: {str(e)}")


# function for update task title
async def update_task_title_service(task_id: int, title: str, db: Session, current_user: User):
    user_id = current_user.get('id') if current_user else None

    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.title = title
        task.updated_by = user_id
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task title updated successfully",
            "id": task.id,
            "title": task.title
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# function for update task status
async def update_task_status_service( task_id: int,status: str,column_id: int,db: Session,current_user: User):
    
    user_id = current_user.get('id') if current_user else None

    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.status = status
        task.column_id = column_id  
        task.updated_by = user_id

        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task status updated successfully",
            "task": {
                "id": task.id,
                "title": task.title,
                "status": task.status,
                "column_id": task.column_id
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

# function for update description
async def update_task_description_service(task_id: int, description: str, db: Session, current_user: User):
    user_id = current_user.get('id') if current_user else None
    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.description = description
        task.updated_by = user_id
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task description updated successfully",
            "id": task.id,
            "description": task.description
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# function for fetch task by id
async def get_task_by_id_service( task_id: int, db: Session, current_user: User):
    task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task 

    
# function for add comments
async def add_comment_service(task_id: int, comment_text: str, db: Session, current_user: User):
    user_name = current_user.get('user_name') if current_user else None

    try:
        if not comment_text:
            raise HTTPException(status_code=400, detail="Comment cannot be empty")

        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        comments = task.comments or []

        new_comment_id = max((c.get("id", 0) for c in comments), default=0) + 1

        comment = {
            "id": new_comment_id,
            "text": comment_text,
            "user_name": user_name,
            "timestamp": datetime.utcnow().isoformat(),
            "replies": []
        }

        comments.append(comment)
        task.comments = comments

        db.add(task)
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Comment added successfully",
            "comment": comment
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to add comment: {str(e)}")



# function for reply the comments 
async def add_reply_to_comment_service( task_id: int, comment_id: int, reply_text: str, db: Session, current_user: dict):
    user_name = current_user.get("user_name") if current_user else None

    if not reply_text:
        raise HTTPException(status_code=400, detail="Reply cannot be empty")

    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        # Use deepcopy to ensure SQLAlchemy change detection works
        comments = deepcopy(task.comments or [])

        # Locate the parent comment
        for comment in comments:
            if comment.get("id") == comment_id:
                replies = comment.get("replies", [])

                new_reply_id = max((r.get("id", 0) for r in replies), default=0) + 1

                reply = {
                    "id": new_reply_id,
                    "text": reply_text,
                    "user_name": user_name,
                    "timestamp": datetime.utcnow().isoformat()
                }

                replies.append(reply)
                comment["replies"] = replies
                break
        else:
            raise HTTPException(status_code=404, detail="Parent comment not found")

        # Assign updated comments to the task (important for SQLAlchemy tracking)
        task.comments = comments

        # Check if SQLAlchemy detected a change
        state = inspect(task)
        print("Is 'comments' dirty:", state.attrs.comments.history.has_changes())
        print("Change history:", state.attrs.comments.history)

        db.add(task)
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Reply added successfully",
            "reply": reply
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to add reply: {str(e)}")
    


# function for upadte due date
async def update_task_due_date_service(task_id: int, due_date: datetime, db: Session, current_user: User):
    user_id = current_user.get('id') if current_user else None

    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.due_date = due_date
        task.updated_by = user_id
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task due date updated successfully",
            "id": task.id,
            "due_date": task.due_date
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    


# function for delete task
async def delete_task_service(task_id: int, db: Session, current_user: User):
    user_id = current_user.get('id') if current_user else None

    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.is_active = False
        task.updated_by = user_id
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task deleted successfully",
            "id": task.id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    



# function for update previous task
async def update_priority_task_service(task_id: int, priority: str , db: Session, current_user: User):
    user_id = current_user.get('id') if current_user else None

    try:
        task = db.query(Task).filter(Task.id == task_id, Task.is_active == True).first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.priority = priority
        task.updated_by = user_id
        db.commit()
        db.refresh(task)

        return {
            "status": 200,
            "message": "Task priority updated successfully",
            "id": task.id,
            "priority": task.priority
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))