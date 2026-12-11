from fastapi import HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.models.kanban_models import KanbanColumn
from app.models.project_models import Project
from app.schemas.kanban_schemas import KanbanColumnCreate, KanbanColumnUpdate,ColumnPositionUpdate
from app.models.user_models import User 
from app.models.task_models import Task


# function for create column

async def create_kanban_columns_for_project_service(
    project_id: int,
    payload: KanbanColumnCreate,
    db: Session,
    current_user: User
):
    print('project_id ==<<<>>', project_id)
    user_id = current_user.get('id') if current_user else None
    print('user_id ==<<<>>', user_id)
    print('payload ==<<<>>', payload.column_name)

    try:
        # Validate project
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.is_active == True
        ).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Check if column already exists
        existing_column = db.query(KanbanColumn).filter(
            KanbanColumn.column_name == payload.column_name,
            KanbanColumn.project_id == project_id,
            KanbanColumn.is_active == True
        ).first()

        if existing_column:
            return {
                "status": 200,
                "message": "Column already exists. Skipping insertion.",
                "column_name": existing_column.column_name,
            }

        # 🔢 Get next position value
        max_position = db.query(KanbanColumn).filter(
            KanbanColumn.project_id == project_id,
            KanbanColumn.is_active == True
        ).order_by(KanbanColumn.position.desc()).first()

        next_position = max_position.position + 1 if max_position and max_position.position is not None else 0

        # ➕ Insert new Kanban column
        new_column = KanbanColumn(
            column_name=payload.column_name,
            project_id=project_id,
            created_by=user_id,
            is_active=True,
            position=next_position  
        )

        db.add(new_column)
        db.commit()
        db.refresh(new_column)

        return {
            "status": 200,
            "message": "Column created successfully",
            "column_name": new_column.column_name,
            "position": new_column.position
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create Kanban column: {str(e)}"
        )



# fetch all columns project related
async def fetch_kanban_columns_for_project_service(project_id: int,db: Session,current_user: User):
    print('project id for fetch column ==<<<>>>', project_id)

    try:
        # ✅ Validate project
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.is_active == True
        ).first()

        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # ✅ Fetch columns ordered by position
        kanban_columns = db.query(KanbanColumn).filter(
            KanbanColumn.project_id == project_id,
            KanbanColumn.is_active == True
        ).order_by(KanbanColumn.position.asc()).all()

        print('kanban_columns ==<<<>>', kanban_columns)

        return {
            "status": 200,
            "columns": kanban_columns  #
        }

    except Exception as e:
        print(f"❌ Error in fetch_kanban_columns_for_project_service: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch project columns for kanban: {str(e)}"
        )



# function for update kanban column 
async def update_kanban_columns_for_project_service(column_id: int,payload: KanbanColumnUpdate,db: Session,current_user: User):
    user_id = current_user.get('id') if current_user else None

    try:
        # Find the column to update
        kanban_column = db.query(KanbanColumn).filter(
            KanbanColumn.id == column_id,
            KanbanColumn.is_active == True
        ).first()

        if not kanban_column:
            raise HTTPException(status_code=404, detail="Column not found")

        # Update fields
        kanban_column.column_name = payload.column_name
        kanban_column.updated_by = user_id  
        db.commit()
        db.refresh(kanban_column)

        return {
            "status": 200,
            "message": "Column updated successfully",
            "id": kanban_column.id,
            "column_name": kanban_column.column_name
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update Kanban column: {str(e)}"
        )


# function for delete kanban column

async def delete_kanban_columns_for_project_service(column_id: int, move_to_column_id: int, db: Session, current_user: User):
    user_id = current_user.get("id")
    print('user_id ==<<<>>>', user_id)

    try:
        source_column = db.query(KanbanColumn).filter(
            KanbanColumn.id == column_id,
            KanbanColumn.is_active == True
        ).first()

        if not source_column:
            raise HTTPException(status_code=404, detail="Column not found")

        target_column = db.query(KanbanColumn).filter(
            KanbanColumn.id == move_to_column_id,
            KanbanColumn.is_active == True
        ).first()

        print('target_column ==<<<>>>', target_column)
        if not target_column:
            raise HTTPException(status_code=404, detail="Target column not found")

        # Move tasks
        db.query(Task).filter(Task.column_id == column_id).update({
            Task.column_id: move_to_column_id,
            Task.status: target_column.column_name,
            Task.updated_by: user_id
        }, synchronize_session=False)

        # Soft delete source column
        source_column.is_active = False
        source_column.updated_by = user_id

        db.commit()
        return {"status": 200, "message": "Column deleted and tasks moved."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))



# function for update column positions
async def update_column_positions_service(payload: dict, db: Session, current_user: User):
    try:
        user_id = current_user.get("id") if current_user else None
        columns = payload.get("columns", [])

        if not columns:
            raise ValueError("No columns provided in payload.")

        for col in columns:
            db.query(KanbanColumn).filter(KanbanColumn.id == col["id"]).update(
                {
                    "position": col["position"],
                    "updated_by": user_id
                }
            )

        db.commit()
        return {"status": 200, "message": "Column positions updated successfully"}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update column positions: {str(e)}")

