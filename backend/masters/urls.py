from rest_framework.routers import DefaultRouter
from . import views as v

router = DefaultRouter()
router.register("companies", v.CompanyViewSet)
router.register("plants", v.PlantViewSet)
router.register("suppliers", v.SupplierViewSet)
router.register("customers", v.CustomerViewSet)
router.register("uoms", v.UOMViewSet)
router.register("items", v.ItemViewSet)
urlpatterns = router.urls
