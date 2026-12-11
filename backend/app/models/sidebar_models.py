from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base


class SidebarItem(Base):
    __tablename__ = "sidebar_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    path = Column(String, nullable=True)
    icon = Column(String, nullable=True)
    role_id = Column(Integer, nullable=False)  
    has_submenu = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    submenu_items = relationship("SubMenuItem", back_populates="parent", cascade="all, delete")


class SubMenuItem(Base):
    __tablename__ = "submenu_items"

    id = Column(Integer, primary_key=True, index=True)
    sidebar_id = Column(Integer, ForeignKey("sidebar_items.id"))
    name = Column(String, nullable=False)
    path = Column(String, nullable=False)
    icon = Column(String, nullable=True)
    badge = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

    parent = relationship("SidebarItem", back_populates="submenu_items")
