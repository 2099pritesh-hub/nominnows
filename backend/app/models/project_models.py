# models/project.py
from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Text, JSON,Float, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.types import DateTime
from app.core.database import Base




class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    project_name = Column(String, nullable=False)
    tech_stack = Column(JSON, nullable=False)
    min_budget = Column(Float, nullable=False)
    max_budget = Column(Float, nullable=False)
    project_type = Column(String, nullable=False)
    timeline = Column(String, nullable=False)
    status = Column(String, nullable=False)  
    description = Column(Text, nullable=True)
    region = Column(Text, nullable=True)
    commission_model = Column(Enum('direct', 'escrow', name='commission_model'), default='escrow')
    is_active = Column(Boolean, default=True)

    # Foreign keys
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Relationships
    proposals = relationship("Proposal", back_populates="project")
    created_user = relationship("User", foreign_keys=[created_by], back_populates="created_projects")
    updated_user = relationship("User", foreign_keys=[updated_by], back_populates="updated_projects")
     # Relationships
    proposals = relationship("Proposal", back_populates="project")

    notifications = relationship("Notification", back_populates="project", cascade="all, delete-orphan")



    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # kanban 
    kanban_columns = relationship("KanbanColumn", back_populates="project", cascade="all, delete-orphan")

    # tasks
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")




    
