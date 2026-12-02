from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Activity
from .serializers import ActivitySerializer


class ProjectActivityListView(generics.ListAPIView):
    serializer_class = ActivitySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        project_id = self.kwargs["project_id"]

        return Activity.objects.filter(
            Q(project__owner=self.request.user) |
            Q(project__members=self.request.user),
            project_id=project_id
        ).select_related(
            "user", "task", "project"
        ).distinct()
