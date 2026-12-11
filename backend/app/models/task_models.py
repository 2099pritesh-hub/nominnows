from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.dialects.postgresql import JSONB

from app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    
    # Required
    title = Column(String, nullable=False)
    
    # Optional
    description = Column(Text, nullable=True)
    priority = Column(String, nullable=True)  
    due_date = Column(DateTime(timezone=True), nullable=True)
    assignee = Column(String, nullable=True)  
    tags = Column(JSON, nullable=True)

    comments = Column(MutableList.as_mutable(JSONB), nullable=True, default=list)

    status = Column(String, nullable=True)
    # Foreign keys
    column_id = Column(Integer, ForeignKey("kanban_columns.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"))
    updated_by = Column(Integer, ForeignKey("users.id"))

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Soft delete
    is_active = Column(Boolean, default=True)

    # Relationships
    kanban_column = relationship("KanbanColumn", back_populates="tasks")
    project = relationship("Project", back_populates="tasks")
    created_user = relationship("User", foreign_keys=[created_by])
    updated_user = relationship("User", foreign_keys=[updated_by])
