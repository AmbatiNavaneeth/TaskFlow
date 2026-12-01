
# TaskFlow - Project Progress

## Phase 1: Project Setup & Backend Foundation

**Status:**  Completed

- Created the project folder structure.
- Initialized Git repository and connected GitHub remote.
- Created and activated Python virtual environment.
- Installed backend dependencies.
- Created Django project and modular applications:
  - accounts
  - projects
  - tasks
  - core
- Implemented a custom User model using Django AbstractUser.
- Added unique email addresses.
- Registered the custom User model in Django Admin.
- Created a Django superuser account.
- Configured Django REST Framework.
- Configured JWT authentication using SimpleJWT.
- Configured access and refresh token lifetimes.
- Enabled refresh token rotation and blacklisting.
- Configured CORS for the React development server.
- Configured Swagger/OpenAPI documentation.
- Validated OpenAPI schema generation.
- Added environment-based configuration using `.env`.
- Created `.env.example`.
- Added root `.gitignore`.
- Configured MySQL using PyMySQL.
- Created Docker Compose configuration for MySQL 8.4.
- Started MySQL container successfully and verified its healthy status.
- Applied all initial database migrations successfully.
- Verified Django database connection using MySQL.
- Confirmed 12 database tables were created.
- Verified custom User model in Django Admin.
- Verified Django Admin and Swagger pages in the browser.
- Passed Django system checks.
- Verified migration consistency.
- Created `requirements.txt` with pinned dependencies.
- Created README and project documentation.
- Committed and pushed initial project foundation to GitHub.

- Perform final Git status and staged changes review.
- Update and verify Phase 1 documentation.
- Commit and push the completed Phase 1 changes to GitHub.

## Current Technology Stack

| Component | Technology |
|---|---|
| Backend | Django |
| API | Django REST Framework |
| Authentication | JWT / SimpleJWT |
| Database | MySQL |
| ORM | Django ORM |
| API Documentation | DRF Spectacular / Swagger |
| Frontend | React.js |
| Styling | Tailwind CSS |
| HTTP Client | Axios |
| Routing | React Router |
| Containerization | Docker / Docker Compose |
| Version Control | Git / GitHub |

## Architecture Principles

- Modular Django applications.
- Environment-based configuration.
- Custom user model.
- Centralized authorization using Policy-Based Access Control (PBAC).
- RESTful API design.
- Separation of frontend and backend.
- Containerized development environment.




## Phase 2 Authentication APIs

TaskFlow uses JWT-based authentication with Django REST Framework and SimpleJWT.

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Register a new user |
| POST | `/api/auth/login/` | Login and receive JWT tokens |
| POST | `/api/auth/refresh/` | Generate a new access token |
| POST | `/api/auth/logout/` | Blacklist refresh token |

### Security Features

- Passwords are securely hashed using Django's password hashing.
- JWT access tokens expire after 15 minutes.
- JWT refresh tokens expire after 7 days.
- Refresh token rotation and blacklisting are enabled.
- Protected APIs require JWT authentication.
- Registration is publicly accessible.
- Logout invalidates the refresh token.

### Authentication Testing

API documentation is available through Swagger:

`http://127.0.0.1:8000/api/docs/`


## Phase 3: Projects and PBAC

- Implemented project CRUD APIs.
- Added project owner and member management.
- Implemented centralized PBAC authorization.
- Added project visibility and owner-only update/delete policies.
- Added 5 project API tests.

## Phase 4: Task Management

- Implemented task CRUD APIs.
- Added task assignment and project membership validation.
- Added search, status/priority filters, ordering, and pagination.
- Implemented task update, delete, and completion policies.
- Added 7 task API tests.

## Phase 5: React Frontend

- Built the React frontend using Vite.
- Added login and registration.
- Added dashboard and project management.
- Added task creation, editing, deletion, and filters.
- Connected frontend to backend using Axios.
- Added Tailwind CSS styling.

## Phase 6: Testing and Final Verification

- Authentication tests: 4 passed.
- PBAC tests: 7 passed.
- Project API tests: 5 passed.
- Task API tests: 7 passed.
- Total: 23 backend tests passed.
- Django system check passed.
- No missing migrations.
- No pending migrations.