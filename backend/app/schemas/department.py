from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class DepartmentBase(BaseModel):
    name: str
    color: Optional[str] = "#3B82F6"


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None


class DepartmentResponse(DepartmentBase):
    id: int
    position: int
    created_at: datetime

    class Config:
        from_attributes = True


class DepartmentReorder(BaseModel):
    department_ids: List[int]  # Ordered list of department IDs
