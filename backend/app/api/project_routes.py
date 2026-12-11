from fastapi import APIRouter, Depends, Request, status, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer
from app.core.database import get_db
from typing import Optional
from app.models.user_models import User
from app.models.project_models import Project
from app.schemas.project_schema import ProjectBriefRequest, ProjectStatusUpdateResponse, ProjectStatusUpdate
from app.services.project_services import generate_project_description, post_project_service, fetch_all_projects, get_project_by_id, update_project_status, delete_project, update_project_service
from app.services.auth_service import get_authenticated_user

router = APIRouter()

@router.post("/generate-description")
async def generate_description(data: ProjectBriefRequest):
    print("📥 Received project brief:", data.brief)
    try:
        description = await generate_project_description(data.brief)
        return {"response": description}
    except Exception as e:
        print("❌ Error generating project description:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to generate project description: {str(e)}")
    

# create project route
@router.post("/post-project")
async def post_project( data: dict,  background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    return await post_project_service(data, db, current_user, background_tasks)




# routes for fetch all project and also appy filter
@router.get("/projects")
def fetch_all_projects_route(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    tech_stack: Optional[str] = Query(None),
    budget_min: Optional[float] = Query(None),
    budget_max: Optional[float] = Query(None),
    timeline: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: User = Depends(get_authenticated_user)
):
    try:
        filters = {
            "search": search,
            "tech_stack": tech_stack.split(",") if tech_stack else None,
            "budget_min": budget_min,
            "budget_max": budget_max,
            "timeline": timeline,
            "region": region,
            "status": status.split(",") if status else None,
        }

        # Clean filters: remove None, "", or []
        filters = {k: v for k, v in filters.items() if v not in [None, "", []]}

        result = fetch_all_projects(db, filters, current_user)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch projects: {str(e)}")


# routes for get project details by id
@router.get("/projects/{project_id}")
def get_project_by_id_route(project_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        return  get_project_by_id(project_id, db, current_user)
    except Exception as e:
        print("❌ Error fetching project by ID:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch project: {str(e)}")



# routes for update project status
@router.put("/projects/{project_id}/status", response_model=ProjectStatusUpdateResponse)
def update_project_status_route(
    project_id: int,
    payload: ProjectStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    print("project_id ==<<>", project_id)
    print("status ==<<>", payload.status)

    try:
        return update_project_status(project_id, payload.status, db, current_user)
    except Exception as e:
        print("❌ Error updating project status:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to update project status: {str(e)}")
    


# routes for delete project
@router.delete("/projects/{project_id}")
def delete_project_route(project_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    print('project_id ==<<>', project_id)

    try:
        result = delete_project(project_id, db)
        if result:
            return {"message": "Project deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Project not found or already deleted")
    except Exception as e:
        print("❌ Error deleting project:", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to delete project: {str(e)}")
    


@router.put("/projects-updated/{project_id}")
def update_project_route(project_id:int, data: dict, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    return update_project_service(project_id,data, db, current_user)