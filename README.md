# Chronexa

### Plan smarter. Study better. Never miss what's next.

Chronexa is a Smart Academic Planner designed to help students organize their academic life in one place. It aims to simplify timetable management, study planning, attendance tracking, assignment deadlines, and academic progress through an intelligent scheduling system.

## Project Overview

- **Project Name:** Chronexa
- **Version:** 0.1.0
- **Project Type:** Smart Academic Planner
- **Development Status:** Phase 1 – Project Foundation
- **Python Version:** 3.12
- **Database:** SQLite

## Technology Stack

| Category | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | HTML, CSS, Vanilla JavaScript |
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

### Verification

- Dependency integrity check: Passed.
- Database tests: 3 passed.
- Error handling and security tests: 5 passed.
- **Total: 8 tests passed.**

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

### 6. Start the application

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Application:

`http://127.0.0.1:8000`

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
│   └── main.py
│
├── tests/
│   ├── test_database.py
│   └── test_error_handling.py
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