
from sqlalchemy.orm import Session
from app.models.notification_models import Notification
from app.schemas.notification_schemas import NotificationCreate

def create_notification(db: Session, data: NotificationCreate) -> Notification:
    notification = Notification(**data.dict())
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification

def get_user_notifications(db: Session, current_user):
    user_id = current_user.get("id") if current_user else None

    return db.query(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc()).all()

def mark_notification_as_read(db: Session, notification_id: int):
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    if notification:
        notification.is_read = True
        db.commit()
        db.refresh(notification)
    return notification

def fetch_notification_by_id(db: Session, notification_id: int):
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    
    return notification

