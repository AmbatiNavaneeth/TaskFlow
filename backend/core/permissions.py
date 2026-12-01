
def authorize(user, action, resource):
    """
    Centralized Policy-Based Access Control.
    Returns True if the user is allowed to perform the action.
    """

    if not user or not user.is_authenticated:
        return False

    # Project visibility: only project members and owner
    if action == "view_project":
        return (
            resource.owner_id == user.id
            or resource.members.filter(id=user.id).exists()
        )

    # Only project owner can update or delete project
    if action in ["update_project", "delete_project"]:
        return resource.owner_id == user.id

    # Only project members or owner can create tasks
    if action == "create_task":
        return (
            resource.owner_id == user.id
            or resource.members.filter(id=user.id).exists()
        )

    # Task creator or assignee can update task
    if action == "update_task":
        return (
            resource.created_by_id == user.id
            or resource.assignee_id == user.id
        )

    # Only owner can delete a Todo task
    if action == "delete_task":
        return (
            resource.status == "TODO"
            and resource.project.owner_id == user.id
        )

    # Complete only when assigned and required info exists
    if action == "complete_task":
        return (
            resource.assignee_id is not None
            and bool(resource.title.strip())
            and bool(resource.description.strip())
        )

    return False
