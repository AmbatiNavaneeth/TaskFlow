
# TaskFlow - Limitations and Future Enhancements

## Current Limitations

- Docker Compose currently runs the MySQL database; Django and React run locally during development.
- Automated backend tests are implemented; frontend automated tests are not yet added.
- Real-time task updates are not implemented.
- Email and in-app notifications are not implemented.
- Authorization policies are currently defined in Python rather than configurable JSON/YAML files.
- CI/CD pipeline is not configured.

## Future Enhancements

- Containerize Django and React and run the complete application through Docker Compose.
- Add frontend automated tests.
- Add real-time task updates using WebSockets.
- Add email and in-app notifications.
- Add an activity timeline for project and task changes.
- Introduce Redis caching.
- Add background jobs for notifications and scheduled tasks.
- Support configurable JSON/YAML authorization policies.
- Configure a CI/CD pipeline for automated testing and deployment.
- Add dashboard analytics and project progress reports.
- Improve session management and refresh token handling.

## Security Considerations

- Passwords are securely hashed using Django authentication.
- JWT authentication protects private APIs.
- Centralized Policy-Based Access Control (PBAC) handles authorization.
- Environment variables keep sensitive configuration outside source control.
- Serializers validate incoming API data.
- Protected endpoints require authentication.
