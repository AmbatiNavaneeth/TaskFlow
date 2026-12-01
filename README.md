

# TaskFlow - Project Management Platform



TaskFlow is a full-stack project management platform inspired by tools like Jira and Trello. It helps users create projects, manage team members, assign tasks, and track task progress.



## Tech Stack



### Backend

\- Python

\- Django

\- Django REST Framework

\- MySQL

\- Django ORM

\- JWT Authentication

\- DRF Spectacular (Swagger / OpenAPI)



### Frontend

\- React.js

\- JavaScript

\- Tailwind CSS

\- Axios

\- React Router



### Tools

\- Git and GitHub

\- Docker and Docker Compose

\- Pytest



## Core Features



\- User registration and login using JWT authentication

\- Project creation, viewing, updating, and deletion

\- Project member management

\- Task creation and management

\- Task search, filtering, and pagination

\- Priority and status tracking

\- Policy-Based Access Control (PBAC)

\- API documentation using Swagger



## Project Structure



```text

TaskFlow/
|-- backend/
|   |-- accounts/
|   |-- projects/
|   |-- tasks/
|   |-- core/
|   |-- config/
|-- frontend/
|-- docs/
|-- .gitignore
|-- README.md

```



## Authentication APIs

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
