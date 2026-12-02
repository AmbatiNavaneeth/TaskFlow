
from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Task
from projects.models import Project


User = get_user_model()


class TaskSerializer(serializers.ModelSerializer):
    created_by = serializers.ReadOnlyField(
        source="created_by.username"
    )

    project = serializers.PrimaryKeyRelatedField(
        queryset=Project.objects.all()
    )

    assignee = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        required=False,
        allow_null=True
    )

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "description",
            "project",
            "created_by",
            "assignee",
            "priority",
            "status",
            "due_date",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        project = attrs.get(
            "project",
            self.instance.project if self.instance else None
        )

        assignee = attrs.get(
            "assignee",
            self.instance.assignee if self.instance else None
        )

        # A task cannot be transferred to another project through editing.
        if (
            self.instance
            and "project" in attrs
            and project.id != self.instance.project_id
        ):
            raise serializers.ValidationError({
                "project": "An existing task cannot be moved to another project."
            })

        if project and assignee:
            is_member = (
                project.owner_id == assignee.id
                or project.members.filter(id=assignee.id).exists()
            )

            if not is_member:
                raise serializers.ValidationError({
                    "assignee": "Assignee must belong to this project."
                })

        return attrs
