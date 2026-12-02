from django.urls import path,include
from .views import ProjectActivityListView

urlpatterns = [
    path(
        "projects/<int:project_id>/activities/",
        ProjectActivityListView.as_view(),
        name="project-activities"
    ),
    path("api/", include("core.urls")),
]