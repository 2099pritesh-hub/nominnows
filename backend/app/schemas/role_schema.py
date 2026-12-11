from pydantic import BaseModel


# Shared properties
class RoleBase(BaseModel):
    name: str

class RoleOut(RoleBase):
    id: int

    class Config:
        orm_mode = True

# Properties to receive via API on creation
class RoleCreate(RoleBase):
    pass


# Properties to receive via API on update
class RoleUpdate(RoleBase):
    pass



