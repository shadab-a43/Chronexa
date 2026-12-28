# Chronexa

### Plan smarter. Study better. Never miss what's next.

Chronexa is a Smart Academic Planner designed to help students organize their academic life in one place. It aims to simplify timetable management, study planning, attendance tracking, assignment deadlines, and academic progress through an intelligent scheduling system.

## Project Overview

- **Project Name:** Chronexa
- **Version:** 0.1.0
- **Project Type:** Smart Academic Planner
- **Development Status:** Phase 3 – Academic Management (In Progress)
- **Python Version:** 3.12
- **Database:** SQLite

## Technology Stack

| Category | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Templating | Jinja2 |
| Database | SQLite |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Configuration | Pydantic Settings |
| Server | Uvicorn |
| Testing | Pytest, HTTPX |

## Planned Features

Chronexa aims to provide the following capabilities:

- **Dashboard:** Today's timetable, next lecture countdown, upcoming deadlines, and daily summary.
- **Academic Management:** Subjects, teachers, classrooms, lectures, and timetable management.
- **Smart Scheduling:** Automatic scheduling, conflict detection, available slot identification, and rescheduling suggestions.
- **Study Management:** Tasks, assignments, exam preparation, revision planning, and study sessions.
- **Attendance Management:** Attendance records, percentage calculations, and attendance warnings.
- **Analytics:** Study hours, academic progress, productivity statistics, and contribution-style activity calendar.
- **Notifications:** Lecture, assignment, exam, and custom reminders.
- **Utilities:** PDF/CSV exports, backup and restore, and personalization settings.

These features will be implemented incrementally across the development phases.

## Development Roadmap

Chronexa v0.1 is planned across ten development phases:

1. Project Foundation
2. Dashboard and Personalization
3. Academic Management
4. Smart Scheduling Engine
5. Study and Task Management
6. Attendance Management
7. Analytics and Progress
8. Notifications and Utilities
9. Testing and Security
10. Final Polish and Release

Each phase includes implementation, testing, bug fixing, manual verification, and documentation updates.

## Current Implementation

### Phase 1 – Project Foundation

**Status: Completed**

Implemented components:

- FastAPI application initialization.
- Centralized application configuration.
- Environment-based settings using `.env`.
- SQLite database connection using SQLAlchemy.
- Alembic migration environment configuration.
- Centralized application logging.
- Rotating log file and console handlers.
- Structured HTTP exception handling.
- Request validation error handling.
- Basic HTTP security headers.
- Root and health check endpoints.
- Pytest configuration and automated tests.
- Separate production and development dependencies.

**Verification:**

- Dependency integrity check: Passed.
- Database tests: 3 passed.
- Error handling and security tests: 5 passed.
- **Total: 8 tests passed.**

### Phase 2 – Dashboard and Personalization

**Status: Completed**

Implemented components:

- Dashboard page served through FastAPI and Jinja2.
- Responsive dashboard layout for desktop, tablet, and mobile.
- Dark and light theme support.
- Theme preference saved in browser local storage.
- Student name personalization.
- Personalized greeting and profile avatar.
- Settings modal with name and appearance controls.
- Settings preferences persist after page refresh.
- Static CSS and JavaScript file serving.
- Existing root and health endpoints preserved.

**Verification:**

- Dashboard page and static assets: Passed.
- Theme switching and persistence: Passed.
- Student name personalization and persistence: Passed.
- Responsive layout: Manually tested.
- Settings functionality: Manually tested.
- Automated dashboard tests: 7 passed.
- Existing database tests: 3 passed.
- Existing error handling and security tests: 5 passed.
- **Total: 15 tests passed.**

### Phase 3 – Academic Management

**Status: In Progress**

#### Subjects Management

Implemented components:

- SQLAlchemy Subject database model.
- Subject database migration using Alembic.
- Pydantic schemas for subject creation, updates, and responses.
- Subject service layer for database operations.
- REST API endpoints for subject management.
- Subject creation, listing, retrieval, updating, and deletion.
- Subject name and semester uniqueness validation.
- Semester and credit validation.
- Dashboard integration with a dedicated Subjects page.
- Add, edit, and delete subject functionality.
- Semester-based subject filtering.
- Responsive subject cards and form modal.
- API error handling and duplicate-subject feedback.
- Existing dashboard personalization and theme functionality preserved.

**Verification:**

- Subject API and CRUD operations: Passed.
- Subject validation and duplicate handling: Passed.
- Subjects frontend integration: Manually tested.
- Subject creation and persistence after refresh: Passed.
- Subject editing and deletion: Passed.
- Semester filtering: Passed.
- Existing theme and personalization: Passed.
- Automated subject tests: 8 passed.

#### Teachers Management

Implemented components:

- SQLAlchemy Teacher database model.
- Teacher database migration using Alembic.
- Pydantic schemas for teacher creation, updates, and responses.
- Teacher service layer for database operations.
- REST API endpoints for teacher management.
- Teacher creation, listing, retrieval, updating, and deletion.
- Teacher information fields including name, department, designation, email, phone, and description.
- Teacher name validation.
- Dashboard integration with a dedicated Teachers page.
- Add, edit, and delete teacher functionality.
- Teacher search functionality.
- Responsive teacher cards and form modal.
- API error handling.
- Existing Subjects and Dashboard functionality preserved.

**Verification:**

- Teacher API and CRUD operations: Passed.
- Teacher validation and not-found handling: Passed.
- Teachers frontend integration: Manually tested.
- Teacher creation and persistence after refresh: Passed.
- Teacher editing and deletion: Passed.
- Teacher search: Manually tested.
- Automated teacher tests: 7 passed.

**Overall Verification:**

- Subjects tests: 8 passed.
- Teachers tests: 7 passed.
- Full automated test suite: **30 tests passed.**
- Dashboard, Subjects, and Teachers integration: Manually tested.

**Remaining Phase 3 Work:**

- Classrooms management.
- Lectures and timetable management.
- Integration testing and final verification.

## Getting Started

### Prerequisites

- Python 3.12
- Git

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd Chronexa
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

### 3. Activate the virtual environment

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
python -m pip install -r requirements-dev.txt
```

### 5. Configure environment variables

Copy `.env.example` to `.env` and update the settings if required.

Never commit your private `.env` file.

### 6. Apply database migrations

```bash
alembic upgrade head
```

### 7. Start the application

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Application:

`http://127.0.0.1:8000`

Dashboard:

`http://127.0.0.1:8000/dashboard`

Health Check:

`http://127.0.0.1:8000/health`

API Documentation:

`http://127.0.0.1:8000/docs`

## Running Tests

Run the complete test suite:

```bash
python -m pytest
```

Check installed dependencies:

```bash
python -m pip check
```

## Project Structure

```text
Chronexa/
│
├── alembic/
│   └── versions/
│       ├── 001b92a474a5_create_subjects_table.py
│       └── 99dd2a870edd_create_teachers_table.py
│
├── app/
│   ├── core/
│   │   ├── config.py
│   │   └── logging_config.py
│   │
│   ├── database/
│   │   ├── base.py
│   │   └── connection.py
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── subject.py
│   │   └── teacher.py
│   │
│   ├── routes/
│   │   ├── subjects.py
│   │   └── teachers.py
│   │
│   ├── schemas/
│   │   ├── subject.py
│   │   └── teacher.py
│   │
│   ├── services/
│   │   ├── subject_service.py
│   │   └── teacher_service.py
│   │
│   ├── static/
│   │   ├── css/
│   │   │   └── dashboard.css
│   │   └── js/
│   │       └── dashboard.js
│   │
│   ├── templates/
│   │   └── dashboard.html
│   │
│   └── main.py
│
├── tests/
│   ├── test_dashboard.py
│   ├── test_database.py
│   ├── test_error_handling.py
│   ├── test_subjects.py
│   └── test_teachers.py
│
├── logs/
├── .env.example
├── .gitignore
├── alembic.ini
├── pytest.ini
├── requirements.txt
├── requirements-dev.txt
└── README.md
```

## Development Principles

- Local-first architecture.
- Student-focused and practical design.
- Secure environment configuration.
- Modular and maintainable code.
- Automated testing throughout development.
- No mandatory cloud services or paid APIs.
- Existing student data must be preserved during application updates.

## License

License to be decided.