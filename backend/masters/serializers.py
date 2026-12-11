from rest_framework import serializers
from . import models as m


def make(model_cls, extra=()):
    class _S(serializers.ModelSerializer):
        class Meta:
            model = model_cls
            fields = "__all__"
            read_only_fields = ["created_by", "created_at", "updated_at"]
    _S.__name__ = f"{model_cls.__name__}Serializer"
    return _S

CompanySerializer = make(m.Company)
PlantSerializer = make(m.Plant)
SupplierSerializer = make(m.Supplier)
CustomerSerializer = make(m.Customer)
UOMSerializer = make(m.UOM)
ItemSerializer = make(m.Item)
