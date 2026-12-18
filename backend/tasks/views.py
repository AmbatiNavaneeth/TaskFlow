
import copy

from django.db.models import Q

from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.pagination import PageNumberPagination

from .models import Task
from projects.models import Project
from .serializers import TaskSerializer
from core.permissions import authorize
from core.utils import log_activity


class TaskPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = TaskPagination
    filter_backends = [SearchFilter, OrderingFilter]

    search_fields = ["title", "description"]
    ordering_fields = ["created_at", "due_date", "priority"]
    ordering = ["-created_at"]

    def get_queryset(self):
        user = self.request.user

        # Get projects allowed by the configured PBAC visibility policy
        visible_project_ids = [
            project.id
            for project in Project.objects.all()
            if authorize(user, "view_project", project)
        ]

        queryset = Task.objects.filter(
            project_id__in=visible_project_ids
        ).distinct()

        status_filter = self.request.query_params.get("status")
        priority_filter = self.request.query_params.get("priority")
        project_filter = self.request.query_params.get("project")

        if status_filter:
            queryset = queryset.filter(status=status_filter.upper())

        if priority_filter:
            queryset = queryset.filter(priority=priority_filter.upper())

        if project_filter:
            queryset = queryset.filter(project_id=project_filter)

        return queryset

    def perform_create(self, serializer):
        project = serializer.validated_data["project"]

        if not authorize(self.request.user, "create_task", project):
            raise PermissionDenied(
                "Only project members can create tasks."
            )

        task = serializer.save(created_by=self.request.user)

        log_activity(
            project,
            self.request.user,
            "TASK_CREATED",
            f"Created task '{task.title}'",
            task
        )

    def perform_update(self, serializer):
        task = self.get_object()

        if not authorize(self.request.user, "update_task", task):
            raise PermissionDenied(
                "Only the task creator or assignee can update tasks."
            )

        candidate = copy.copy(task)

        for field, value in serializer.validated_data.items():
            setattr(candidate, field, value)

        # Check completion requirements when changing status to COMPLETED
        if (
            task.status != Task.Status.COMPLETED
            and candidate.status == Task.Status.COMPLETED
        ):
            if not authorize(
                self.request.user,
                "complete_task",
                candidate
            ):
                raise PermissionDenied(
                    "A task needs an assignee, title and description "
                    "before it can be completed."
                )

        task = serializer.save()

        log_activity(
            task.project,
            self.request.user,
            "TASK_UPDATED",
            f"Updated task '{task.title}'",
            task
        )

    def perform_destroy(self, instance):
        if not authorize(
            self.request.user,
            "delete_task",
            instance
        ):
            raise PermissionDenied(
                "Only the project owner can delete TODO tasks."
            )

        log_activity(
            instance.project,
            self.request.user,
            "TASK_DELETED",
            f"Deleted task '{instance.title}'"
        )

        instance.delete()
