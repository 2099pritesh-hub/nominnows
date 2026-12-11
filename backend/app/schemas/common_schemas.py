from pydantic import BaseModel
from typing import List, Optional


class SubMenuItemCreate(BaseModel):
    name: str
    path: str
    icon: Optional[str] = None
    badge: Optional[str] = None
    is_active: Optional[bool] = True


class SidebarItemCreate(BaseModel):
    name: str
    path: Optional[str] = None
    icon: Optional[str] = None
    role_id: int
    has_submenu: Optional[bool] = False
    is_active: Optional[bool] = True
    submenu_items: Optional[List[SubMenuItemCreate]] = []



class SubMenuItemOut(BaseModel):
    id: int
    name: str
    path: str
    icon: Optional[str] = None
    badge: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class SidebarItemOut(BaseModel):
    id: int
    name: str
    path: Optional[str] = None
    icon: Optional[str] = None
    has_submenu: bool
    is_active: bool
    submenu_items: List[SubMenuItemOut] = []

    class Config:
        from_attributes = True
