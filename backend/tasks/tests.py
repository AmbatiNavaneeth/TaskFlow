
from datetime import date

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

from projects.models import Project
from .models import Task

User = get_user_model()


class TaskAPITests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username="nav_owner",
            email="owner@example.com",
            password="TestPass123!"
        )
        self.member = User.objects.create_user(
            username="nav_member",
            email="member@example.com",
            password="TestPass123!"
        )
        self.outsider = User.objects.create_user(
            username="nav_outsider",
            email="outsider@example.com",
            password="TestPass123!"
        )

        self.project = Project.objects.create(
            name="Website Development",
            owner=self.owner
        )
        self.project.members.add(self.member)

        self.url = "/api/tasks/"

        self.task = Task.objects.create(
            title="Build login page",
            description="Create the login page UI",
            project=self.project,
            created_by=self.owner,
            assignee=self.member,
            priority="HIGH",
            status="TODO"
        )

    def test_project_member_can_create_task(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.post(self.url, {
            "title": "Build dashboard",
            "description": "Create dashboard UI",
            "project": self.project.id,
            "priority": "MEDIUM"
        })

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_outsider_cannot_view_project_tasks(self):
        self.client.force_authenticate(user=self.outsider)

        response = self.client.get(self.url)

        self.assertEqual(response.data["count"], 0)

    def test_task_search(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get(self.url, {"search": "login"})

        self.assertEqual(response.data["count"], 1)

    def test_task_status_and_priority_filters(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get(
            self.url,
            {"status": "TODO", "priority": "HIGH"}
        )

        self.assertEqual(response.data["count"], 1)

    def test_creator_can_update_task(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.patch(
            f"{self.url}{self.task.id}/",
            {"title": "Updated login page"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_only_owner_can_delete_todo_task(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.delete(f"{self.url}{self.task.id}/")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.owner)

        response = self.client.delete(f"{self.url}{self.task.id}/")

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_task_cannot_be_completed_without_assignee(self):
        self.task.assignee = None
        self.task.save()

        self.client.force_authenticate(user=self.owner)

        response = self.client.patch(
            f"{self.url}{self.task.id}/",
            {"status": "COMPLETED"}
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
