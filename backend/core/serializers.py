
from rest_framework import serializers
from .models import Activity


class ActivitySerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(
        source="user.username",
        read_only=True,
        default=None
    )

    task_title = serializers.CharField(
        source="task.title",
        read_only=True,
        default=None
    )

    class Meta:
        model = Activity
        fields = [
            "id",
            "project",
            "task",
            "task_title",
            "user",
            "user_name",
            "action",
            "description",
            "created_at",
        ]
        read_only_fields = fields
