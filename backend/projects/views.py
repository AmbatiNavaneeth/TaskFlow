from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db import models

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from .models import Project
from .serializers import ProjectSerializer
from core.permissions import authorize
from core.utils import log_activity


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        visible_projects = [
            project.id
            for project in Project.objects.all()
            if authorize(user, "view_project", project)
        ]

        return Project.objects.filter(
            id__in=visible_projects
        )

    def perform_create(self, serializer):
        project = serializer.save(owner=self.request.user)

        # Automatically add the owner as a project member
        project.members.add(self.request.user)

        log_activity(
            project,
            self.request.user,
            "PROJECT_CREATED",
            f"Created project '{project.name}'"
        )

    def perform_update(self, serializer):
        project = self.get_object()

        if not authorize(self.request.user, "update_project", project):
            raise PermissionDenied(
                "Only the project owner can update it."
            )

        project = serializer.save()

        log_activity(
            project,
            self.request.user,
            "PROJECT_UPDATED",
            f"Updated project '{project.name}'"
        )

    def perform_destroy(self, instance):
        if not authorize(
            self.request.user,
            "delete_project",
            instance
        ):
            raise PermissionDenied(
                "Only the project owner can delete it."
            )

        instance.delete()


User = get_user_model()


class ProjectMemberView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        project = get_object_or_404(Project, pk=pk)

        if not authorize(request.user, "update_project", project):
            raise PermissionDenied(
                "Only the project owner can manage members."
            )

        username = request.data.get("username", "").strip()

        if not username:
            return Response(
                {"error": "username is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        member = get_object_or_404(User, username=username)

        if member == project.owner:
            return Response(
                {"error": "The project owner is already the owner."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if project.members.filter(pk=member.pk).exists():
            return Response(
                {"error": "This user is already a project member."},
                status=status.HTTP_400_BAD_REQUEST
            )

        project.members.add(member)

        log_activity(
            project,
            request.user,
            "MEMBER_ADDED",
            f"Added {member.username} to the project"
        )

        return Response(
            {"message": f"{member.username} added to project"},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk, user_id):
        project = get_object_or_404(Project, pk=pk)

        if not authorize(request.user, "update_project", project):
            raise PermissionDenied(
                "Only the project owner can manage members."
            )

        member = get_object_or_404(User, pk=user_id)

        if not project.members.filter(pk=member.pk).exists():
            return Response(
                {"error": "This user is not a project member."},
                status=status.HTTP_404_NOT_FOUND
            )

        project.members.remove(member)

        log_activity(
            project,
            request.user,
            "MEMBER_REMOVED",
            f"Removed {member.username} from the project"
        )

        return Response(
            {"message": f"{member.username} removed from the project"},
            status=status.HTTP_200_OK
        )