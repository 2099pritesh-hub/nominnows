from sqlalchemy.types import DateTime
from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
from .task_models import Task
from .project_models import Project
from .kanban_models import KanbanColumn
from .agency_models import Agency
from .company_models import Company
from .message_models import Message
from .notification_models import Notification
from .proposal_models import Proposal, Milestone
from .role_models import Role
from .sidebar_models import SidebarItem

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True)
    phone_number = Column(String, unique=True)
    password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)

    role_id = Column(Integer, ForeignKey("roles.id"))
    role = relationship("Role")

    # Consistent relationship pattern
    created_projects = relationship("Project", foreign_keys="[Project.created_by]", back_populates="created_user")
    updated_projects = relationship("Project", foreign_keys="[Project.updated_by]", back_populates="updated_user")

    created_proposals = relationship("Proposal", foreign_keys="[Proposal.created_by]", back_populates="created_user")
    updated_proposals = relationship("Proposal", foreign_keys="[Proposal.updated_by]", back_populates="updated_user")

    created_milestones = relationship("Milestone", foreign_keys="[Milestone.created_by]", back_populates="created_user")
    updated_milestones = relationship("Milestone", foreign_keys="[Milestone.updated_by]", back_populates="updated_user")
#     created_milestones = relationship(
#     "Milestone",
#     back_populates="created_user",
#     foreign_keys="[Milestone.created_by]"
# )

#     updated_milestones = relationship(
#         "Milestone",
#         back_populates="updated_user",
#         foreign_keys="[Milestone.updated_by]"
#     )

    # kanban
    created_kanban_column = relationship("KanbanColumn", foreign_keys="[KanbanColumn.created_by]", back_populates="created_user")
    updated_kanban_column = relationship("KanbanColumn", foreign_keys="[KanbanColumn.updated_by]", back_populates="updated_user")

    # tasks
    created_tasks = relationship("Task", foreign_keys="[Task.created_by]", back_populates="created_user")
    updated_tasks = relationship("Task", foreign_keys="[Task.updated_by]", back_populates="updated_user")



    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    company_profile = relationship("Company", back_populates="user", uselist=False, cascade="all, delete-orphan")
    agency_profile = relationship("Agency", back_populates="user", uselist=False, cascade="all, delete-orphan")

    sent_messages = relationship("Message", back_populates="sender", foreign_keys='Message.sender_id')
    received_messages = relationship("Message", back_populates="receiver", foreign_keys='Message.receiver_id')

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    
