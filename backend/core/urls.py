
from django.urls import path
from .views import ProjectActivityListView

urlpatterns = [
    path(
        "projects/<int:project_id>/activities/",
        ProjectActivityListView.as_view(),
        name="project-activities"
    ),
]
