
from django.test import TestCase
from django.contrib.auth import get_user_model

from projects.models import Project
from tasks.models import Task
from core.permissions import authorize, validate_policies

from unittest.mock import patch

User = get_user_model()


class PBACPermissionTests(TestCase):
    
    
    def setUp(self):
        self.owner = User.objects.create_user(
            username="nav_owner",
            email="owner@example.com",
            password="TestPassword123!"
        )
        self.member = User.objects.create_user(
            username="nav_member",
            email="member@example.com",
            password="TestPassword123!"
        )
        self.outsider = User.objects.create_user(
            username="nav_outsider",
            email="outsider@example.com",
            password="TestPassword123!"
        )

        self.project = Project.objects.create(
            name="TaskFlow Test Project",
            owner=self.owner
        )
        self.project.members.add(self.member)

        self.task = Task.objects.create(
            title="Test task",
            description="Test description",
            project=self.project,
            created_by=self.member,
            assignee=self.owner
        )

    def test_only_owner_and_members_can_view_project(self):
        self.assertTrue(authorize(self.owner, "view_project", self.project))
        self.assertTrue(authorize(self.member, "view_project", self.project))
        self.assertFalse(authorize(self.outsider, "view_project", self.project))

    def test_only_owner_can_update_or_delete_project(self):
        self.assertTrue(authorize(self.owner, "update_project", self.project))
        self.assertTrue(authorize(self.owner, "delete_project", self.project))
        self.assertFalse(authorize(self.member, "update_project", self.project))
        self.assertFalse(authorize(self.member, "delete_project", self.project))

    def test_only_members_can_create_tasks(self):
        self.assertTrue(authorize(self.owner, "create_task", self.project))
        self.assertTrue(authorize(self.member, "create_task", self.project))
        self.assertFalse(authorize(self.outsider, "create_task", self.project))

    def test_only_creator_or_assignee_can_update_task(self):
        self.assertTrue(authorize(self.member, "update_task", self.task))
        self.assertTrue(authorize(self.owner, "update_task", self.task))
        self.assertFalse(authorize(self.outsider, "update_task", self.task))

    def test_only_owner_can_delete_todo_task(self):
        self.assertTrue(authorize(self.owner, "delete_task", self.task))
        self.assertFalse(authorize(self.member, "delete_task", self.task))

        self.task.status = Task.Status.IN_PROGRESS
        self.assertFalse(authorize(self.owner, "delete_task", self.task))

    def test_task_completion_requires_assignee_and_details(self):
        self.assertTrue(authorize(self.member, "complete_task", self.task))

        self.task.assignee = None
        self.assertFalse(authorize(self.member, "complete_task", self.task))

        self.task.assignee = self.owner
        self.task.description = ""
        self.assertFalse(authorize(self.member, "complete_task", self.task))

    def test_unauthenticated_user_is_denied(self):
        self.assertFalse(authorize(None, "view_project", self.project))

    def test_policy_configuration_is_valid(self):
        self.assertTrue(validate_policies())
    
    def test_policy_configuration_is_valid(self):
        self.assertTrue(validate_policies())
        
    def test_invalid_condition_is_rejected(self):
        invalid_policies = {
            "view_project": {
                "any": ["unknown_condition"]
            }
        }

        with patch("core.permissions.load_policies", return_value=invalid_policies):
            with self.assertRaises(ValueError):
                validate_policies()


    def test_policy_with_both_any_and_all_is_rejected(self):
        invalid_policies = {
            "view_project": {
                "any": ["user_is_owner"],
                "all": ["user_is_member"]
            }
        }

        with patch("core.permissions.load_policies", return_value=invalid_policies):
            with self.assertRaises(ValueError):
                validate_policies()