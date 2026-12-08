# Task Management Application

A full-stack task management application built with **FastAPI, React, PostgreSQL, and Docker**. It provides secure user authentication and a complete task management experience through a RESTful API and an interactive frontend.

## Features

### Backend
- RESTful API built with FastAPI
- User registration and login
- JWT-based authentication and authorization
- Secure password hashing
- Complete task CRUD operations
- User-specific task access and authorization
- Task filtering and search
- Sorting and pagination
- Task priorities (Low, Medium, High)
- Due-date management
- Input validation and structured exception handling
- PostgreSQL integration using SQLAlchemy
- Database migrations using Alembic
- Automated testing using pytest

### Frontend
- React-based user interface
- User login and authentication
- Task dashboard
- Create, edit, and delete tasks
- Task search, filtering, and sorting
- Priority management
- Due-date tracking and overdue indicators
- Responsive interface
- Form validation and error handling

### DevOps
- Dockerized frontend and backend
- PostgreSQL container
- Docker Compose orchestration
- Nginx configuration for frontend serving and API proxying
- Automated database migrations during backend startup

## Tech Stack

| Category | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Frontend | React, JavaScript, HTML, CSS |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT, OAuth2 |
| Password Security | pwdlib |
| Database Migrations | Alembic |
| Testing | pytest |
| API Documentation | Swagger UI, OpenAPI |
| Web Server | Nginx |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## Project Architecture

```text
task-management-api/
│
├── app/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── main.py
│   ├── database.py
│   ├── config.py
│   ├── security.py
│   ├── dependencies.py
│   └── exceptions.py
│
├── alembic/
│   └── versions/
│
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
│
├── tests/
├── docker-compose.yml
├── Dockerfile
├── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop
- Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/niranjananumula15/task-management-api.git

cd task-management-api
```

### 2. Configure Environment Variables

Create the required `.env` file based on the project's configuration.

Configure the database connection and authentication secret key according to your local setup.

**Important:** Never commit database passwords, JWT secrets, or other sensitive credentials to GitHub.

### 3. Start the Application Using Docker

Build the images and start all services:

```bash
docker compose up --build -d
```

Docker Compose starts:

- FastAPI backend
- PostgreSQL database
- React frontend served through Nginx

Database migrations are applied during backend startup.

### 4. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| OpenAPI Schema | http://localhost:8000/openapi.json |

### 5. Verify Running Containers

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

This stops the containers without deleting the database volume.

## Local Development Setup

For development without Docker:

### Backend

Create and activate a Python virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables and PostgreSQL database connection.

Apply database migrations:

```bash
alembic upgrade head
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend API: http://127.0.0.1:8000

### Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Use the local URL displayed in the terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users/register` | Register a new user |
| POST | `/auth/login` | Authenticate and obtain an access token |
| GET | `/auth/me` | Retrieve the authenticated user |
| POST | `/tasks/` | Create a task |
| GET | `/tasks/` | Retrieve tasks |
| GET | `/tasks/{task_id}` | Retrieve a specific task |
| PUT | `/tasks/{task_id}` | Update a task |
| DELETE | `/tasks/{task_id}` | Delete a task |

Protected endpoints require a valid access token.

For interactive API exploration, visit `/docs`.

## Running Tests

Run the backend test suite from the project root:

```bash
pytest
```

**Test status:** 30 tests passed during project verification.

## Security

- Secure password hashing
- JWT-based authentication
- User-specific task authorization
- Environment-based configuration
- Request validation using Pydantic
- Protected API endpoints

## Future Enhancements

- Cloud deployment
- CI/CD automation
- Additional analytics and productivity insights

## Author

**Niranjan Reddy**

GitHub: [niranjananumula15](https://github.com/niranjananumula15)

---

If you find this project useful, feel free to explore the repository and its implementation.