from core.views import SoftDeleteModelViewSet
from .models import User
from .serializers import UserSerializer


class UserViewSet(SoftDeleteModelViewSet):
    queryset = User.objects.all().order_by("id")
    serializer_class = UserSerializer

    def perform_create(self, serializer):          # User-ku created_by illa
        self._audit("CREATE", serializer.save())
