from sqlalchemy.orm import Session
from sqlalchemy import func,  or_, and_
from fastapi import HTTPException, status
from typing import Dict, Any
from app.schemas.message_schemas import UserRead, MessageCreate
from app.models.message_models import Message
from app.models.user_models import User
from app.models.proposal_models import Proposal
from app.models.project_models import Project
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError


async def get_user_list_for_chat(db: Session, current_user: User) -> list[UserRead]:
    user_id = current_user.get("id") if current_user else None
    role_id = current_user.get("role_id") if current_user else None
    if role_id == 1:  
        # Fetch agency users who submitted shortlisted proposals on this company's projects
        shortlisted_agency_users = (
            db.query(User)
            .join(Proposal, Proposal.created_by == User.id)
            .join(Project, Proposal.project_id == Project.id)
            .filter(
                Project.created_by == user_id,
                Proposal.status != "Applied" ,
                User.role_id == 2
            )
            .distinct()
            .all()
        )

        print('shortlisted_agency_users ==<<>>', [
            {
                "id": user.id,
                "user_name": user.user_name,
                "email": user.email,
                "role_id": user.role_id,
            }
            for user in shortlisted_agency_users
        ])
        return shortlisted_agency_users

    elif role_id == 2:  # Agency
        company_users = (
            db.query(User)
            .join(Project, Project.created_by == User.id)
            .join(Proposal, Proposal.project_id == Project.id)
            .filter(
                Proposal.created_by == user_id,
                User.role_id == 1
            )
            .distinct()
            .all()
        )
        return company_users

    return []



# function for send message
async def send_message_service(data: MessageCreate, db: Session, current_user: User):
    try:

        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id
        if not user_id:
            return {"status": 401, "message": "Unauthorized user."}

        payload = {
            "message": data.message,
            "sender_id": user_id,
            "receiver_id": data.receiver_id,
            "created_by": user_id,
            "is_active": True,
            "created_at": datetime.utcnow()
        }

        new_message = Message(**payload)
        db.add(new_message)
        db.commit()
        db.refresh(new_message)

        

        return {
            "status": 200,
            "message": "Message sent successfully",
            "data": {
                "id": new_message.id,
                "message": new_message.message,
                "sender_id": new_message.sender_id,
                "receiver_id": new_message.receiver_id,
                "created_at": new_message.created_at
            }
        }

    except SQLAlchemyError as e:
        db.rollback()
        print("Database error:", str(e))
        return {"status": 500, "message": "Database error", "error": str(e)}

    except Exception as e:
        print("Unexpected error:", str(e))
        return {"status": 500, "message": "Something went wrong", "error": str(e)}
    




async def get_messages_service(receiver_id: int, db: Session, current_user: str):
    user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id
    try:
        messages = (
            db.query(Message)
            .filter(
                or_(
                    and_(Message.sender_id == user_id, Message.receiver_id == receiver_id),
                    and_(Message.sender_id == receiver_id, Message.receiver_id == user_id)
                )
            )
            .order_by(Message.created_at.asc())
            .all()
        )

        return {
            "status": 200,
            "message": "Messages fetched successfully",
            "data": messages,
            "sender": "You" 
        }

    except Exception as e:
        print("Error fetching messages:", str(e))
        return {
            "status": 500,
            "message": "Failed to fetch messages",
            "error": str(e)
        }




# update chat as read
async def mark_messages_as_read_service(user_id: int, db: Session, current_user: User):
    """
    Only mark messages as read when user views the chat (not just on fetch).
    """

    receiver_user_id = current_user.get("id") if current_user else None
    print('receiver_user_id ==<<<>>', receiver_user_id)

    try:
        # Fetch all unread messages sent by sender_id to current logged-in user
        unread_messages = db.query(Message).filter(
            and_(
                Message.receiver_id == receiver_user_id,
                Message.is_read == False
            )
        ).all()


        print('unread_messages ==<<<>>', unread_messages)

        if not unread_messages:
            return {"status": 200, "message": "No unread messages to mark."}

        for msg in unread_messages:
            msg.is_read = True
            msg.read_at = datetime.utcnow()

        db.commit()

        return {
            "status": 200,
            "message": f"{len(unread_messages)} messages marked as read from user {sender_id}"
        }

    except Exception as e:
        db.rollback()
        return {
            "status": 500,
            "message": "Failed to mark messages as read",
            "detail": str(e)
        }