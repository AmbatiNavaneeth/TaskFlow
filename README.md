# TaskFlow – Project Management Platform

TaskFlow is a full-stack project management application inspired by tools like Jira and Trello. It allows users to create and manage projects, add project members, assign tasks, and track task progress.

The application uses a centralized **Policy-Based Access Control (PBAC)** system to enforce authorization rules across project and task operations.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Access and refresh token support.
- Logout with refresh-token blacklisting.
- Protected API endpoints.

### Project Management
- Create, view, update, and delete projects.
- Add and remove project members.
- Project visibility restricted to owners and members.
- Project ownership and membership management.

### Task Management
- Create, view, update, and delete tasks.
- Assign tasks to project members.
- Set task priority and status.
- Set task due dates.
- Search tasks by title and description.
- Filter tasks by status, priority, and project.
- Paginated task results.

### Authorization and Security
- Centralized Policy-Based Access Control (PBAC).
- Project ownership and membership checks.
- Task creator and assignee permissions.
- Restrictions on task deletion and completion.
- Password hashing using Django authentication.
- JWT authentication for protected endpoints.
- Serializer-level input validation.

### Frontend
- React-based user interface.
- Dashboard displaying project and task information.
- Project and task management screens.
- Search and filtering.
- Form validation and API error handling.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Python, Django, Django REST Framework |
| Database | MySQL |
| Authentication | SimpleJWT |
| API Documentation | DRF Spectacular, Swagger |
| Testing | Django Test Framework |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── accounts/
│   ├── core/
│   ├── projects/
│   ├── tasks/
│   ├── config/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
├── docs/
│   ├── project-progress.md
│   └── limitations-and-future-enhancements.md
├── docker-compose.yml
├── test-all.ps1
├── .gitignore
└── README.md
```

## Running the Application with Docker

Docker Compose is the recommended way to run TaskFlow.

### Prerequisites

- Docker Desktop installed and running.
- Git installed.

### 1. Clone the repository

```bash
git clone https://github.com/AmbatiNavaneeth/TaskFlow.git
cd TaskFlow
```

### 2. Start the application

```bash
docker compose up -d --build
```

Docker Compose starts the following services:

- MySQL database
- Django REST Framework backend
- React frontend

The backend applies database migrations during startup.

### 3. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger API Documentation | http://localhost:8000/api/docs/ |

### 4. Check container status

```bash
docker compose ps
```

### 5. View application logs

```bash
docker compose logs -f backend
```

To view all service logs:

```bash
docker compose logs -f
```

### 6. Stop the application

```bash
docker compose down
```

MySQL data is stored in a Docker volume and is preserved when containers are stopped using the command above.

To remove containers and the database volume permanently:

```bash
docker compose down -v
```

**Warning:** This removes the stored database data.

## Running Without Docker

Docker Compose is recommended, but the backend and frontend can also be run separately for local development.

### Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Create the environment file:

```powershell
Copy-Item .env.example .env
```

Configure the database credentials in `backend/.env`.

For a locally running MySQL server, configure:

```env
DB_HOST=localhost
```

Apply migrations:

```powershell
python manage.py migrate
```

Start the backend:

```powershell
python manage.py runserver
```

### Frontend Setup

Open another terminal and navigate to the frontend directory:

