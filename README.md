# AI Project Management Pipeline

A visual project management tool with a pipeline queue and assembly line workflow.

![Pipeline View](docs/pipeline.png)

## Features

- **Pipeline View**: Queue of projects waiting to start, with drag-and-drop reordering
- **Assembly Line View**: Active projects displayed at department stations with animated conveyor belt
- **Admin View** (password protected):
  - Add/edit/delete projects
  - Start projects (move from pipeline to assembly line)
  - Move projects between department stations
  - Mark projects as completed
  - Manage departments (add, reorder, delete, customize colors)
- **Stakeholder View**: Read-only view of all project statuses

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Python + FastAPI
- **Database**: PostgreSQL
- **State Management**: React Query + Context API
- **Drag & Drop**: @dnd-kit

## Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL 14+

## Setup

### 1. Database Setup

Create a PostgreSQL database:

```bash
createdb pipeline_db
```

Or with psql:

```sql
CREATE DATABASE pipeline_db;
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment (optional)
cp .env.example .env
# Edit .env with your database credentials

# Seed demo data (optional)
python seed.py

# Start the server
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

## Configuration

### Environment Variables (Backend)

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pipeline_db
ADMIN_PASSWORD=admin123
SECRET_KEY=your-secret-key-change-in-production
```

### Admin Login

Default password: `admin123` (configurable via `ADMIN_PASSWORD` env variable)

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app
│   │   ├── config.py         # Settings
│   │   ├── database.py       # DB connection
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic schemas
│   │   └── routers/          # API routes
│   ├── seed.py               # Demo data
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Pipeline/     # Pipeline view
    │   │   ├── AssemblyLine/ # Assembly line view
    │   │   ├── Admin/        # Admin controls
    │   │   └── common/       # Shared components
    │   ├── contexts/         # React contexts
    │   ├── hooks/            # Custom hooks
    │   ├── api/              # API client
    │   └── types/            # TypeScript types
    └── package.json

## API Endpoints

### Projects
- `GET /api/projects` - List all projects
- `GET /api/projects/pipeline` - Get queued projects
- `GET /api/projects/assembly` - Get active projects
- `POST /api/projects` - Create project (admin)
- `PUT /api/projects/{id}` - Update project (admin)
- `PUT /api/projects/reorder` - Reorder pipeline (admin)
- `PUT /api/projects/{id}/start` - Start project (admin)
- `PUT /api/projects/{id}/move` - Move to department (admin)
- `PUT /api/projects/{id}/complete` - Complete project (admin)
- `DELETE /api/projects/{id}` - Delete project (admin)

### Departments
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department (admin)
- `PUT /api/departments/{id}` - Update department (admin)
- `PUT /api/departments/reorder` - Reorder departments (admin)
- `DELETE /api/departments/{id}` - Delete department (admin)

### Auth
- `POST /api/auth/login` - Admin login
- `GET /api/auth/verify` - Verify token
