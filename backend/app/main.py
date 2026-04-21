from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from .database import engine, Base
from .routers import departments_router, projects_router, auth_router
from .routers.auth import limiter
from .models import Department, Project  # Import models to register them

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Project Management Pipeline",
    description="API for managing projects in a pipeline visualization",
    version="1.0.0",
)

# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(departments_router)
app.include_router(projects_router)


@app.get("/")
def root():
    return {"message": "AI Project Management Pipeline API", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "healthy"}
