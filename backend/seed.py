"""
Seed script to populate the database with initial demo data.
Run with: python seed.py
"""

from app.database import SessionLocal, engine, Base
from app.models.department import Department
from app.models.project import Project, ProjectStatus, ProjectSize

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:
    # Clear existing data
    db.query(Project).delete()
    db.query(Department).delete()
    db.commit()

    # Create departments (independent stations - no particular order)
    # AS-Tech departments: purple (#9333EA)
    # Other departments: blue (#3B82F6), white (#E5E5E5), brown (#8B4513)
    departments_data = [
        # AS-Tech (purple)
        ("Autocuration", "#9333EA"),
        ("EditorialOne", "#9333EA"),
        ("AS IT", "#9333EA"),
        ("Head of Engineering", "#9333EA"),
        ("Lego", "#9333EA"),
        # Others (blue, white, brown)
        ("Team Next", "#3B82F6"),
        ("Business", "#E5E5E5"),
        ("Newsroom", "#3B82F6"),
        ("SEO", "#8B4513"),
        ("Curato", "#E5E5E5"),
        ("Legal", "#8B4513"),
        ("Sales Impact", "#3B82F6"),
        ("Media Impact", "#E5E5E5"),
    ]

    departments = []
    for i, (name, color) in enumerate(departments_data):
        dept = Department(name=name, color=color, position=i)
        db.add(dept)
        departments.append(dept)

    db.commit()

    # Refresh to get IDs
    for dept in departments:
        db.refresh(dept)

    # Helper to find department by name
    def get_dept(name):
        return next((d for d in departments if d.name == name), None)

    # Create projects in the pipeline (queued - no department yet)
    pipeline_projects = [
        Project(
            name="Topic Pages",
            description="New topic pages feature for content organization",
            size=ProjectSize.L,
            status=ProjectStatus.QUEUED,
            pipeline_position=0,
        ),
        Project(
            name="CVD Tool",
            description="Content verification and distribution tool",
            size=ProjectSize.S,
            status=ProjectStatus.QUEUED,
            pipeline_position=1,
        ),
        Project(
            name="Memory für Hey_",
            description="Memory feature integration for Hey_ platform",
            size=ProjectSize.M,
            status=ProjectStatus.QUEUED,
            pipeline_position=2,
        ),
        Project(
            name="Rita-Lean",
            description="Rita lean implementation project",
            size=ProjectSize.M,
            status=ProjectStatus.QUEUED,
            pipeline_position=3,
        ),
    ]

    for proj in pipeline_projects:
        db.add(proj)

    # Create projects on the assembly line (active at various departments)
    from datetime import datetime, timedelta

    active_projects = [
        Project(
            name="QCC",
            description="Quality Content Curation system",
            size=ProjectSize.M,
            status=ProjectStatus.ACTIVE,
            department_id=get_dept("Autocuration").id,
            started_at=datetime.utcnow() - timedelta(days=5),
        ),
        Project(
            name="Push Balancer",
            description="Load balancing for push notifications",
            size=ProjectSize.S,
            status=ProjectStatus.ACTIVE,
            department_id=get_dept("EditorialOne").id,
            started_at=datetime.utcnow() - timedelta(days=3),
        ),
        Project(
            name="DPA with Groundly to BILD",
            description="DPA integration with Groundly for BILD",
            size=ProjectSize.XL,
            status=ProjectStatus.ACTIVE,
            department_id=get_dept("AS IT").id,
            started_at=datetime.utcnow() - timedelta(days=7),
        ),
        Project(
            name="Groundly for WELT",
            description="Groundly implementation for WELT",
            size=ProjectSize.XL,
            status=ProjectStatus.ACTIVE,
            department_id=get_dept("Team Next").id,
            started_at=datetime.utcnow() - timedelta(days=2),
        ),
    ]

    for proj in active_projects:
        db.add(proj)

    db.commit()
    print("Database seeded successfully!")
    print(f"Created {len(departments)} departments")
    print(f"Created {len(pipeline_projects)} pipeline projects")
    print(f"Created {len(active_projects)} active projects")

except Exception as e:
    print(f"Error seeding database: {e}")
    db.rollback()
finally:
    db.close()
