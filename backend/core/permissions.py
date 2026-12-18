
import json
from pathlib import Path


POLICY_FILE = Path(__file__).with_name("policies.json")


SUPPORTED_CONDITIONS = {
    "user_is_owner",
    "user_is_member",
    "user_is_project_owner",
    "user_is_project_member",
    "user_is_creator",
    "user_is_assignee",
    "task_is_todo",
    "task_has_assignee",
    "task_has_title",
    "task_has_description",
}


def load_policies():
    with POLICY_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def validate_policies(policies=None):
    if policies is None:
        policies = load_policies()

    if not isinstance(policies, dict):
        raise ValueError("Policies must be a JSON object.")

    for action, policy in policies.items():
        if not isinstance(policy, dict):
            raise ValueError(f"Invalid policy format: {action}")

        if len(policy) != 1 or not (
            "all" in policy or "any" in policy
        ):
            raise ValueError(
                f"Policy must contain exactly one of 'all' or 'any': {action}"
            )

        conditions = next(iter(policy.values()))

        if not isinstance(conditions, list) or not conditions:
            raise ValueError(
                f"Policy conditions must be a non-empty list: {action}"
            )

        for condition in conditions:
            if condition not in SUPPORTED_CONDITIONS:
                raise ValueError(
                    f"Unsupported condition '{condition}' in policy '{action}'"
                )

    return True


def evaluate_condition(condition, user, resource):

    if condition == "user_is_owner":
        return getattr(resource, "owner_id", None) == user.id

    if condition == "user_is_member":
        return (
            getattr(resource, "owner_id", None) == user.id
            or resource.members.filter(id=user.id).exists()
        )

    if condition == "user_is_project_owner":
        return resource.project.owner_id == user.id

    if condition == "user_is_project_member":
        return (
            resource.project.owner_id == user.id
            or resource.project.members.filter(id=user.id).exists()
        )

    if condition == "user_is_creator":
        return resource.created_by_id == user.id

    if condition == "user_is_assignee":
        return resource.assignee_id == user.id

    if condition == "task_is_todo":
        return resource.status == "TODO"

    if condition == "task_has_assignee":
        return resource.assignee_id is not None

    if condition == "task_has_title":
        return bool(resource.title and resource.title.strip())

    if condition == "task_has_description":
        return bool(resource.description and resource.description.strip())

    return False


def authorize(user, action, resource):

    if not user or not user.is_authenticated:
        return False

    policies = load_policies()
    validate_policies(policies)

    policy = policies.get(action)

    if not policy:
        return False

    if "all" in policy:
        return all(
            evaluate_condition(condition, user, resource)
            for condition in policy["all"]
        )

    if "any" in policy:
        return any(
            evaluate_condition(condition, user, resource)
            for condition in policy["any"]
        )

    return False
