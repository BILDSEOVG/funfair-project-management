from .departments import router as departments_router
from .projects import router as projects_router
from .auth import router as auth_router

__all__ = ["departments_router", "projects_router", "auth_router"]
