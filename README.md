
# TaskFlow – Project Management Platform

TaskFlow is a full-stack project management application inspired by tools like Jira and Trello. It allows users to create projects, manage project members, create and assign tasks, and track task progress.

The application uses centralized Policy-Based Access Control (PBAC) to enforce authorization rules.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Access and refresh tokens.
- Logout with refresh-token blacklisting.
- Protected API endpoints.

### Project Management
- Create, view, update, and delete projects.
- Add and remove project members.
- Project visibility restricted to owners and members.

### Task Management
- Create, view, update, and delete tasks.
- Assign tasks to project members.
- Set task priority and status.
- Set task due dates.
- Search tasks by title and description.
- Filter tasks by status, priority, and project.
- Paginated task results.

### Authorization
- Centralized PBAC engine.
- Project ownership and membership checks.
- Task creator and assignee permissions.
- Restrictions on task deletion and completion.

### Frontend
- React-based user interface.
- Dashboard with project and task information.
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
├── .gitignore
└── README.md
```

## Running the Application with Docker

### Prerequisites
- Docker Desktop installed and running.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/AmbatiNavaneeth/TaskFlow.git
cd TaskFlow
```

### 2. Start the complete application

```bash
docker compose up -d --build
```

Docker Compose starts:
- MySQL database
- Django backend
- React frontend

The backend automatically applies database migrations during startup.

### 3. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger API Docs | http://localhost:8000/api/docs/ |

### 4. Check container status

```bash
docker compose ps
```

### 5. View application logs

```bash
docker compose logs -f backend
```

### 6. Stop the application

```bash
docker compose down
```

The MySQL data is stored in a Docker volume and is preserved when containers are stopped using the command above.

## Running Without Docker (Local Development)

Docker Compose is the recommended way to run the complete application.

For local development, configure the backend environment using the provided example:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

Configure the database credentials in `backend/.env`, then install backend dependencies and run Django using the instructions in the backend directory.

For the frontend, install dependencies and start the Vite development server from the frontend directory:

```bash
npm install
npm run dev
```

## Testing

The backend includes automated tests covering:

- Authentication
- PBAC authorization policies
- Project APIs
- Task APIs

Run backend tests from the backend directory:

```bash
python manage.py test
```

**Latest test result:** 23 tests passed.

Additional checks:

```bash
python manage.py check
python manage.py makemigrations --check --dry-run
```

## API Documentation

Swagger documentation is available at:

http://localhost:8000/api/docs/

The API supports authentication, project management, project membership, and task management operations.

## Security

- Passwords are hashed using Django's authentication system.
- JWT authentication protects private API endpoints.
- Centralized PBAC controls access to resources.
- Environment variables are used for sensitive configuration.
- API serializers validate incoming data.

## Current Scope

TaskFlow is configured as a local development/demo application using Docker Compose. The Django development server and Vite development server are used inside the containers. Production deployment would require additional hardening and production-grade application servers.

## Future Enhancements

See [Limitations and Future Enhancements](docs/limitations-and-future-enhancements.md).

## Author

**Ambati Navaneeth**

GitHub: https://github.com/AmbatiNavaneeth
