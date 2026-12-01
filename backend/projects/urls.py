
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ProjectViewSet, ProjectMemberView

router = DefaultRouter()
router.register("", ProjectViewSet, basename="project")

urlpatterns = [
    path("", include(router.urls)),
    path(
        "<int:pk>/members/",
        ProjectMemberView.as_view(),
        name="project-members"
    ),
    path(
        "<int:pk>/members/<int:user_id>/",
        ProjectMemberView.as_view(),
        name="project-member-remove"
    ),
]
