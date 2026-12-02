
from .models import Activity


def log_activity(project, user, action, description, task=None):
    Activity.objects.create(
        project=project,
        task=task,
        user=user,
        action=action,
        description=description
    )
