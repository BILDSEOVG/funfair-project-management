from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from ..database import Base


class ProjectStatus(str, enum.Enum):
    QUEUED = "queued"
    ACTIVE = "active"
    COMPLETED = "completed"


class ProjectSize(str, enum.Enum):
    XS = "xs"
    S = "s"
    M = "m"
    L = "l"
    XL = "xl"
    XXL = "xxl"


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(String(1000), nullable=True)
    size = Column(Enum(ProjectSize), default=ProjectSize.M, nullable=False)  # T-shirt size
    status = Column(Enum(ProjectStatus), default=ProjectStatus.QUEUED, nullable=False)
    pipeline_position = Column(Integer, nullable=True)  # Position in queue (for queued projects)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)  # Current station (for active projects)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    started_at = Column(DateTime(timezone=True), nullable=True)  # When moved to assembly line
    completed_at = Column(DateTime(timezone=True), nullable=True)

    department = relationship("Department", back_populates="projects")
