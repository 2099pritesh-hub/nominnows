# routes/notification.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.notification_schemas import NotificationCreate, NotificationRead


from app.services.notification_service import create_notification, get_user_notifications, mark_notification_as_read, fetch_notification_by_id
from app.models.user_models import User
from app.core.database import get_db
from app.services.auth_service import get_authenticated_user

router = APIRouter()

@router.post("/notifications", response_model=NotificationRead)
def create_new_notification(
    data: NotificationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    return create_notification(db, data)

@router.get("/notifications", response_model=list[NotificationRead])
def get_my_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user)
):
    return get_user_notifications(db, current_user)

@router.post("/notifications/{notification_id}/mark-read/", response_model=NotificationRead)
def mark_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    notif = mark_notification_as_read(db, notification_id)
    if not notif or notif.user_id != current_user["id"]:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notif


# function for get notifaction based on id


@router.get("/notifications/{notification_id}", response_model=NotificationRead)
def get_notification_by_id(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user),
):
    # Fetch notification
    notif = fetch_notification_by_id(db, notification_id)
    if not notif or notif.user_id != current_user["id"]:
        raise HTTPException(status_code=404, detail="Notification not found")

    # Mark as read if not already
    if not notif.is_read:
        notif = mark_notification_as_read(db, notification_id)

    return notif