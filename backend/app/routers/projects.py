from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime
from ..database import get_db
from ..models.project import Project, ProjectStatus
from ..models.department import Department
from ..schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectReorder,
    ProjectMove,
    ProjectStart,
)
from .auth import verify_admin_token

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("", response_model=List[ProjectResponse])
def get_all_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).all()
    return projects


@router.get("/pipeline", response_model=List[ProjectResponse])
def get_pipeline_projects(db: Session = Depends(get_db)):
    projects = (
        db.query(Project)
        .filter(Project.status == ProjectStatus.QUEUED)
        .order_by(Project.pipeline_position)
        .all()
    )
    return projects


@router.get("/assembly", response_model=List[ProjectResponse])
def get_assembly_projects(db: Session = Depends(get_db)):
    projects = (
        db.query(Project)
        .filter(Project.status == ProjectStatus.ACTIVE)
        .order_by(Project.department_id)
        .all()
    )
    return projects


@router.get("/completed", response_model=List[ProjectResponse])
def get_completed_projects(db: Session = Depends(get_db)):
    projects = (
        db.query(Project)
        .filter(Project.status == ProjectStatus.COMPLETED)
        .order_by(Project.completed_at.desc())
        .all()
    )
    return projects


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.post("", response_model=ProjectResponse)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    # Get the next pipeline position
    max_position = (
        db.query(func.max(Project.pipeline_position))
        .filter(Project.status == ProjectStatus.QUEUED)
        .scalar()
        or -1
    )

    db_project = Project(
        name=project.name,
        description=project.description,
        status=ProjectStatus.QUEUED,
        pipeline_position=max_position + 1,
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project: ProjectUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    if project.name is not None:
        db_project.name = project.name
    if project.description is not None:
        db_project.description = project.description
    if project.size is not None:
        db_project.size = project.size

    db.commit()
    db.refresh(db_project)
    return db_project


@router.put("/reorder", response_model=List[ProjectResponse])
def reorder_pipeline(
    reorder: ProjectReorder,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    # Update positions based on the order in the list
    for position, project_id in enumerate(reorder.project_ids):
        db_project = db.query(Project).filter(Project.id == project_id).first()
        if db_project and db_project.status == ProjectStatus.QUEUED:
            db_project.pipeline_position = position

    db.commit()
    return (
        db.query(Project)
        .filter(Project.status == ProjectStatus.QUEUED)
        .order_by(Project.pipeline_position)
        .all()
    )


@router.put("/{project_id}/start", response_model=ProjectResponse)
def start_project(
    project_id: int,
    start: ProjectStart,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    if db_project.status != ProjectStatus.QUEUED:
        raise HTTPException(status_code=400, detail="Project is not in the pipeline")

    # Verify department exists
    department = db.query(Department).filter(Department.id == start.department_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")

    db_project.status = ProjectStatus.ACTIVE
    db_project.pipeline_position = None
    db_project.department_id = start.department_id
    db_project.started_at = datetime.utcnow()

    db.commit()
    db.refresh(db_project)
    return db_project


@router.put("/{project_id}/move", response_model=ProjectResponse)
def move_project(
    project_id: int,
    move: ProjectMove,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    if db_project.status != ProjectStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="Project is not active")

    # Verify department exists
    department = db.query(Department).filter(Department.id == move.department_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")

    db_project.department_id = move.department_id

    db.commit()
    db.refresh(db_project)
    return db_project


@router.put("/{project_id}/complete", response_model=ProjectResponse)
def complete_project(
    project_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    if db_project.status != ProjectStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="Project is not active")

    db_project.status = ProjectStatus.COMPLETED
    db_project.department_id = None
    db_project.completed_at = datetime.utcnow()

    db.commit()
    db.refresh(db_project)
    return db_project


@router.put("/{project_id}/back-to-pipeline", response_model=ProjectResponse)
def move_back_to_pipeline(
    project_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    """Move an active project back to the pipeline queue."""
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    if db_project.status != ProjectStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="Project is not active")

    # Get the next pipeline position (add to end of queue)
    max_position = (
        db.query(func.max(Project.pipeline_position))
        .filter(Project.status == ProjectStatus.QUEUED)
        .scalar()
        or -1
    )

    db_project.status = ProjectStatus.QUEUED
    db_project.department_id = None
    db_project.pipeline_position = max_position + 1
    db_project.started_at = None

    db.commit()
    db.refresh(db_project)
    return db_project


@router.put("/{project_id}/uncomplete", response_model=ProjectResponse)
def uncomplete_project(
    project_id: int,
    move: ProjectMove,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    """Undo completing a project - move it back to active in a department."""
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    if db_project.status != ProjectStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Project is not completed")

    # Verify department exists
    department = db.query(Department).filter(Department.id == move.department_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")

    db_project.status = ProjectStatus.ACTIVE
    db_project.department_id = move.department_id
    db_project.completed_at = None

    db.commit()
    db.refresh(db_project)
    return db_project


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(db_project)
    db.commit()
    return {"message": "Project deleted"}
