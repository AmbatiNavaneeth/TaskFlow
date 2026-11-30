# TaskFlow - Project Progress



## Phase 1: Project Setup & Backend Foundation



**Status:** In Progress



### Completed



- Created the project folder structure.

- Initialized Git repository and connected GitHub remote.

- Created and activated Python virtual environment.

- Installed backend dependencies.

- Created Django project and modular applications:

&#x20; - accounts

&#x20; - projects

&#x20; - tasks

&#x20; - core

- Implemented a custom User model using Django AbstractUser.

- Added unique email addresses.

- Registered the custom User model in Django Admin.

- Configured Django REST Framework.

- Configured JWT authentication using SimpleJWT.

- Configured access and refresh token lifetimes.

- Enabled refresh token rotation and blacklisting.

- Configured CORS for the React development server.

- Configured Swagger/OpenAPI documentation.

- Added environment-based configuration using `.env`.

- Created `.env.example`.

- Added root `.gitignore`.

- Configured MySQL using PyMySQL.

- Generated the initial migration for the custom User model.

- Created `requirements.txt` with pinned dependencies.



### Pending



- Start and configure the MySQL database.

- Apply initial database migrations.

- Verify Swagger documentation in the browser.

- Complete final Phase 1 checks.

- Commit and push Phase 1 to GitHub.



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
