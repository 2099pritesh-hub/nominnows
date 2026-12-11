from datetime import datetime
from  typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException, status as http_status, Request, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.proposal_models import Proposal
from app.models.project_models import Project
from app.models.user_models import User
from app.schemas.proposal_schema import  ProposalOut, ProposalDetailResponse, ProposalsResponse, ProposalUpdateRequest, MilestoneStatusUpdate, MilestoneUpdateSchema, ProposalMilestoneCreate

from app.services.auth_service import get_authenticated_user

from app.services.proposal_service import (
        generate_proposal_based_project, post_proposal_to_project, fetch_proposal_by_id,
        fetch_submitted_agency_proposals, fetch_proposal_by_project_id, update_proposal_status_service,
        fetch_company_proposals_for_project, update_proposal_service, create_proposal_milstone_service, updated_milestone_status_service,
        update_milestone_service)

router = APIRouter()



@router.post("/generate-proposal", summary="Generate AI proposal from full project object")
async def generate_proposal_endpoint(request: Request):
    try:
        payload = await request.json()
        project = payload.get("project")

        if not project:
            raise HTTPException(status_code=400, detail="Missing project data")

        proposal = await generate_proposal_based_project(project)
        return {"proposal": proposal}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Route to submit a proposal for a project

@router.post("/proposals/{project_id}/submit-proposal", response_model=ProposalOut)
async def submit_proposal(project_id: int,data: dict,  request: Request, background_tasks: BackgroundTasks, db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user)):
    
    try:
        result =  await post_proposal_to_project(
            project_id, data, db, current_user, background_tasks)

        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# Route to fetch proposal details by ID
@router.get("/proposals-details/{proposal_id}", response_model=ProposalDetailResponse)
async def get_proposal_by_id(proposal_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    proposal = await fetch_proposal_by_id(proposal_id, db)
    print(f"🔍 Fetched proposal: {proposal}")
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return proposal
   

@router.get("/proposals/project/{project_id}", response_model=ProposalDetailResponse)
async def get_proposal_by_project_id(project_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    proposal = await fetch_proposal_by_project_id(project_id, db)
    print(f"🔍 Fetched proposal: {proposal}")
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return proposal

# routes for fetching agency proposals
@router.get("/agency/proposals", response_model=List[ProposalsResponse])
async def get_agency_proposals(db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    proposal = await fetch_submitted_agency_proposals( db, current_user)
    print(f"🔍 Fetched proposal: {proposal}")
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return proposal


# routes for fetch company proposal related proposal company recieved
@router.get("/company/proposals", response_model=List[ProposalsResponse])
async def get_company_proposals(db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    proposal = await fetch_company_proposals_for_project( db, current_user)
    print(f"🔍 Fetched proposal: {proposal}")
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return proposal




# routes for updated proposal status
@router.put("/proposals/{proposal_id}/status")
async def update_proposal_status(proposal_id: int,data: Dict[str, str], background_tasks: BackgroundTasks, db: Session = Depends(get_db) , current_user: User = Depends(get_authenticated_user)):
    try:
        status = data.get("status")
        result = await update_proposal_status_service(proposal_id, status, db, current_user, background_tasks)
        return result
    except Exception as e:
        raise HTTPException(status_code=404, detail="Proposal not found")



@router.put("/proposals/{proposal_id}")
async def update_proposal( proposal_id: int, data: ProposalUpdateRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_authenticated_user)):
    try:
        result = update_proposal_service(proposal_id, data, db, current_user, background_tasks)
        return result
    except Exception as e:
        raise HTTPException(status_code=404, detail="Proposal not found")
    



# routes for create milstone 
@router.post("/proposals/{proposal_id}/milestones")
async def create_proposal_milestone_routes(  proposal_id: int, data: ProposalMilestoneCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    try:
        result = await create_proposal_milstone_service(
            proposal_id, data, db, current_user, background_tasks
        )
        return result["data"]  # return milestone object for frontend
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.put("/milestones/{mileStone_id}")
async def update_milestone_status_route(mileStone_id: int,payload: MilestoneStatusUpdate, background_tasks: BackgroundTasks, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):
    try:
        print('payload ==<<>>', payload)
        result = await updated_milestone_status_service(mileStone_id,payload.status,  payload.comments, db,current_user, background_tasks)

        if not result:
            raise HTTPException(
                status_code=http_status.HTTP_404_NOT_FOUND,
                detail="Milestone not found or update failed"
            )

        return {"message": "Milestone status updated successfully", "milestone": result}
    except Exception as e:
        raise HTTPException(status_code=404, detail="Unable to update milestone")




@router.put("/milestones-update/{mileStone_id}")
async def updated_miltestone_routes(mileStone_id: int, payload: MilestoneUpdateSchema, background_tasks: BackgroundTasks, db: Session = Depends(get_db),current_user: User = Depends(get_authenticated_user)):

    try:
        result = await update_milestone_service(mileStone_id, payload, db, current_user, background_tasks)
        print('result ==<<>>', result)
        if not result:
            raise HTTPException(
                status_code=http_status.HTTP_404_NOT_FOUND,
                detail="Milestone not found or update failed"
            )

        return {"message": "Milestone updated successfully", "milestone": result}
    
    except Exception as e:
        raise HTTPException(status_code=404, detail="Unable to update milestone")
