# TaskFlow – Project Management Platform

TaskFlow is a full-stack project management platform inspired by tools like Jira and Trello. It allows users to create projects, manage team members, assign tasks, and track project progress.

## Tech Stack

### Backend
- Python
- Django
- Django REST Framework
- MySQL
- Django ORM
- SimpleJWT Authentication
- DRF Spectacular (Swagger / OpenAPI)

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router
- Lucide React

### Tools
- Git and GitHub
- Docker and Docker Compose
- Pytest and pytest-django

## Features

### Authentication
- User registration and login.
- JWT access and refresh tokens.
- Protected API endpoints.
- Refresh token rotation and blacklisting.
- Secure password hashing.

### Project Management
- Create, view, update, and delete projects.
- Add and remove project members.
- Project visibility restricted to project owners and members.

### Task Management
- Create, view, update, and delete tasks.
- Assign tasks to users.
- Set task priorities: Low, Medium, High.
- Track task statuses: To Do, In Progress, Completed.
- Search tasks and filter by status, priority, and project.
- Paginated task listing.
- Set task due dates.

### Access Control
TaskFlow implements Policy-Based Access Control (PBAC) through a centralized authorization function:

`authorize(user, action, resource)`

The authorization layer enforces the following policies:

1. Only project owners and members can view a project.
2. Only the project owner can update a project.
3. Only the project owner can delete a project.
4. Only project members can create tasks.
5. Only the task creator or assignee can update a task.
6. Only the project owner can delete a task, and only when its status is To Do.
7. A task can be marked Completed only when it has an assignee and its required information is provided.

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── accounts/
│   ├── projects/
│   ├── tasks/
│   ├── core/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── docs/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Python 3.14
- Node.js and npm
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/AmbatiNavaneeth/TaskFlow.git
cd TaskFlow
```

### 2. Configure environment variables

From the project root:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

Open `backend/.env` and configure your local Django secret key and MySQL credentials.

The default Docker Compose MySQL credentials are:

- Database: `taskflow_db`
- User: `taskflow_user`
- Password: `taskflow_password`
- Host: `localhost`
- Port: `3306`

Keep your actual `.env` file private. Never commit it to Git.

### 3. Start MySQL using Docker Compose

From the project root:

```bash
docker compose up -d
docker compose ps
```

### 4. Set up the backend

From the backend directory:

```bash
cd backend
python -m venv .venv
```

Activate the environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply migrations:

```bash
python manage.py migrate
```

Start Django:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### 5. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173/`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Register a user |
| POST | `/api/auth/login/` | Obtain JWT tokens |
| POST | `/api/auth/refresh/` | Refresh access token |
| POST | `/api/auth/logout/` | Blacklist refresh token |

### Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects/` | List accessible projects |
| POST | `/api/projects/` | Create a project |
| GET | `/api/projects/{id}/` | Retrieve a project |
| PUT/PATCH | `/api/projects/{id}/` | Update a project |
| DELETE | `/api/projects/{id}/` | Delete a project |
| POST | `/api/projects/{id}/members/` | Add a project member |
| DELETE | `/api/projects/{id}/members/{user_id}/` | Remove a project member |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks/` | List accessible tasks |
| POST | `/api/tasks/` | Create a task |
| GET | `/api/tasks/{id}/` | Retrieve a task |
| PUT/PATCH | `/api/tasks/{id}/` | Update a task |
| DELETE | `/api/tasks/{id}/` | Delete a task |

Task listing supports search, filtering, and pagination through query parameters such as `search`, `status`, `priority`, `project`, and `page`.

## API Documentation

Interactive API documentation is available through Swagger:

`http://127.0.0.1:8000/api/docs/`

## Database

TaskFlow uses MySQL with Django ORM and Django migrations.

The database stores user accounts, projects, project memberships, and tasks with their relationships.

## Docker

Docker Compose is provided for the MySQL database service.

Start the configured services:

```bash
docker compose up -d
```

Stop them:

```bash
docker compose down
```

## Security

- Passwords are stored using Django's password hashing.
- JWT authentication protects API endpoints.
- Refresh tokens can be blacklisted on logout.
- PBAC authorization is centralized.
- Environment secrets are kept outside version control.

## Future Improvements

- Automated notifications.
- Activity timeline.
- Redis caching.
- Background task processing.
- WebSocket-based real-time updates.
- Configurable JSON/YAML authorization policies.

## Author

**Ambati Navaneeth**

GitHub: [AmbatiNavaneeth](https://github.com/AmbatiNavaneeth)
