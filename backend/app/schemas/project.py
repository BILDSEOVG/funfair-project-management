from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from ..models.project import ProjectStatus, ProjectSize


class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    size: ProjectSize = ProjectSize.M


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    size: Optional[ProjectSize] = None


class DepartmentInfo(BaseModel):
    id: int
    name: str
    color: str

    class Config:
        from_attributes = True


class ProjectResponse(ProjectBase):
    id: int
    size: ProjectSize
    status: ProjectStatus
    pipeline_position: Optional[int] = None
    department_id: Optional[int] = None
    department: Optional[DepartmentInfo] = None
    created_at: datetime
    updated_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ProjectReorder(BaseModel):
    project_ids: List[int]  # Ordered list of project IDs in pipeline


class ProjectMove(BaseModel):
    department_id: int  # Target department station


class ProjectStart(BaseModel):
    department_id: int  # Initial department to start at
