from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from ..database import get_db
from ..models.department import Department
from ..schemas.department import (
    DepartmentCreate,
    DepartmentUpdate,
    DepartmentResponse,
    DepartmentReorder,
)
from .auth import verify_admin_token

router = APIRouter(prefix="/api/departments", tags=["departments"])


@router.get("", response_model=List[DepartmentResponse])
def get_departments(db: Session = Depends(get_db)):
    departments = db.query(Department).order_by(Department.position).all()
    return departments


@router.post("", response_model=DepartmentResponse)
def create_department(
    department: DepartmentCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    # Get the next position
    max_position = db.query(func.max(Department.position)).scalar() or -1

    db_department = Department(
        name=department.name,
        color=department.color,
        position=max_position + 1,
    )
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department


@router.put("/{department_id}", response_model=DepartmentResponse)
def update_department(
    department_id: int,
    department: DepartmentUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_department = db.query(Department).filter(Department.id == department_id).first()
    if not db_department:
        raise HTTPException(status_code=404, detail="Department not found")

    if department.name is not None:
        db_department.name = department.name
    if department.color is not None:
        db_department.color = department.color

    db.commit()
    db.refresh(db_department)
    return db_department


@router.put("/reorder", response_model=List[DepartmentResponse])
def reorder_departments(
    reorder: DepartmentReorder,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    # Update positions based on the order in the list
    for position, dept_id in enumerate(reorder.department_ids):
        db_department = db.query(Department).filter(Department.id == dept_id).first()
        if db_department:
            db_department.position = position

    db.commit()
    return db.query(Department).order_by(Department.position).all()


@router.delete("/{department_id}")
def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    db_department = db.query(Department).filter(Department.id == department_id).first()
    if not db_department:
        raise HTTPException(status_code=404, detail="Department not found")

    # Check if any projects are at this station
    if db_department.projects:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete department with active projects. Move projects first.",
        )

    db.delete(db_department)
    db.commit()
    return {"message": "Department deleted"}
