from sqlalchemy import Column, Integer, Float,Text, DateTime, String, ForeignKey, Boolean, Enum,Date
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime
from enum import Enum as PyEnum
from datetime import datetime, date
from sqlalchemy.dialects.postgresql import JSONB

from .payment_models import Payment

class MilestoneStatus(str, PyEnum):
    PENDING = "pending"
    APPROVED = "approved"
    CHANGES =  "changes"
    REJECTED = "rejected"
    PAID = "paid"





class Proposal(Base):
    __tablename__ = "proposals"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    content = Column(Text, nullable=False)
    status = Column(String, nullable=False, default="sent") 
    cost = Column(Float, nullable=True)  
    timeline = Column(String, nullable=True) 
    is_active = Column(Boolean, default=True)


    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    # Foreign key columns
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Relationships
    created_user = relationship("User", back_populates="created_proposals", foreign_keys=[created_by])
    updated_user = relationship("User", back_populates="updated_proposals", foreign_keys=[updated_by])
    project = relationship("Project", back_populates="proposals")

    notifications = relationship("Notification", back_populates="proposal", cascade="all, delete-orphan")
    milestones = relationship("Milestone", back_populates="proposal", cascade="all, delete-orphan")




class Milestone(Base):
    __tablename__ = "milestones"
    
    id = Column(Integer, primary_key=True, index=True)
    proposal_id = Column(Integer, ForeignKey("proposals.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(String(500), nullable=True)  
    amount = Column(Float, nullable=False)
    due_date = Column(Date, nullable=True)  
    status = Column(Enum(MilestoneStatus), default=MilestoneStatus.PENDING, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    comments = Column(Text, nullable=False)


    created_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    updated_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)


    agency_id = Column(Integer, ForeignKey("agencies.id", ondelete="SET NULL"), nullable=True)
    
    # Relationship
    proposal = relationship("Proposal", back_populates="milestones")
    payments = relationship("Payment", back_populates="milestone")

    # agency = relationship("Milestone", back_populates="milestones")
    agency = relationship("Agency", back_populates="milestones")

    created_user = relationship("User", back_populates="created_milestones", foreign_keys=[created_by])
    updated_user = relationship("User", back_populates="updated_milestones", foreign_keys=[updated_by])

    notifications = relationship("Notification", back_populates="milestone")

