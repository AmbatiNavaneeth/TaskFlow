from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Project

User = get_user_model()


class ProjectMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username"]


class ProjectSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source="owner.username")

    members = serializers.SerializerMethodField()

    def get_members(self, obj):
        return [
            {
                "id": member.id,
                "username": member.username
            }
            for member in obj.members.all()
        ]

    member_details = ProjectMemberSerializer(
        source="members",
        many=True,
        read_only=True
    )

    class Meta:
        model = Project
        fields = [
            "id",
            "name",
            "description",
            "owner",
            "members",
            "member_details",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "owner",
            "members",
            "member_details",
            "created_at",
            "updated_at",
        ]