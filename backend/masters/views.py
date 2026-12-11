from core.views import SoftDeleteModelViewSet
from . import models as m, serializers as s
from rest_framework import filters
from rest_framework.permissions import IsAuthenticated
from core.permissions import HasRolePermission


class MasterViewSet(SoftDeleteModelViewSet):
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    ordering = ["-id"]
    permission_classes = [IsAuthenticated, HasRolePermission]
    permission_module = "masters"

    def get_queryset(self):
        qs = super().get_queryset()
        active = self.request.query_params.get("is_active")
        if active in ("true", "false"):
            qs = qs.filter(is_active=(active == "true"))
        return qs


class CompanyViewSet(MasterViewSet):
    queryset = m.Company.objects.all(); serializer_class = s.CompanySerializer
    search_fields = ["name", "gst_number"]

class PlantViewSet(MasterViewSet):
    queryset = m.Plant.objects.all(); serializer_class = s.PlantSerializer
    search_fields = ["code", "name"]

class SupplierViewSet(MasterViewSet):
    queryset = m.Supplier.objects.all(); serializer_class = s.SupplierSerializer
    search_fields = ["code", "name", "phone"]

class CustomerViewSet(MasterViewSet):
    queryset = m.Customer.objects.all(); serializer_class = s.CustomerSerializer
    search_fields = ["code", "name", "phone"]

class UOMViewSet(MasterViewSet):
    queryset = m.UOM.objects.all(); serializer_class = s.UOMSerializer
    search_fields = ["code", "name"]

class ItemViewSet(MasterViewSet):
    queryset = m.Item.objects.select_related("uom").all(); serializer_class = s.ItemSerializer
    search_fields = ["code", "name"]

    def get_queryset(self):
        qs = super().get_queryset()
        t = self.request.query_params.get("item_type")
        return qs.filter(item_type=t) if t else qs
