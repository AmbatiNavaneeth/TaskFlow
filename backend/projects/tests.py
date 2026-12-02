
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

from projects.models import Project

User = get_user_model()


class ProjectAPITests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username="project_owner",
            email="owner@example.com",
            password="StrongTestPass123!"
        )
        self.member = User.objects.create_user(
            username="project_member",
            email="member@example.com",
            password="StrongTestPass123!"
        )
        self.outsider = User.objects.create_user(
            username="project_outsider",
            email="outsider@example.com",
            password="StrongTestPass123!"
        )

        self.project = Project.objects.create(
            name="TaskFlow Project",
            description="Test project",
            owner=self.owner
        )
        self.project.members.add(self.member)

        self.url = "/api/projects/"

    def test_owner_can_create_project(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.post(
            self.url,
            {"name": "New Project", "description": "Created for testing"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Project.objects.count(), 2)

    def test_only_owner_and_members_can_view_project(self):
        self.client.force_authenticate(user=self.owner)
        self.assertEqual(len(self.client.get(self.url).data), 1)

        self.client.force_authenticate(user=self.member)
        self.assertEqual(len(self.client.get(self.url).data), 1)

        self.client.force_authenticate(user=self.outsider)
        self.assertEqual(len(self.client.get(self.url).data), 0)

    def test_only_owner_can_update_project(self):
        detail_url = f"{self.url}{self.project.id}/"

        self.client.force_authenticate(user=self.member)
        response = self.client.patch(
            detail_url, {"name": "Unauthorized Update"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.owner)
        response = self.client.patch(
            detail_url, {"name": "Updated Project"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_only_owner_can_delete_project(self):
        detail_url = f"{self.url}{self.project.id}/"

        self.client.force_authenticate(user=self.member)
        response = self.client.delete(detail_url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.owner)
        response = self.client.delete(detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_only_owner_can_add_or_remove_members(self):
        member_url = f"{self.url}{self.project.id}/members/"

        # Non-owner cannot add members
        self.client.force_authenticate(user=self.member)
        response = self.client.post(
            member_url,
            {"username": self.outsider.username},
            format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        # Owner can add members using username
        self.client.force_authenticate(user=self.owner)
        response = self.client.post(
            member_url,
            {"username": self.outsider.username},
            format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(
            self.project.members.filter(id=self.outsider.id).exists()
        )

        # Owner can remove members
        response = self.client.delete(
            f"{member_url}{self.outsider.id}/"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(
            self.project.members.filter(id=self.outsider.id).exists()
        )

    def test_cannot_add_existing_member(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.post(
            f"{self.url}{self.project.id}/members/",
            {"username": self.member.username},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_cannot_add_project_owner_as_member(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.post(
            f"{self.url}{self.project.id}/members/",
            {"username": self.owner.username},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_cannot_add_unknown_username(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.post(
            f"{self.url}{self.project.id}/members/",
            {"username": "unknown_user"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
