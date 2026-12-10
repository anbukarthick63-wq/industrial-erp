from django.contrib import admin
from . import models
for mdl in (models.Company, models.Plant, models.Supplier, models.Customer, models.UOM, models.Item):
    admin.site.register(mdl)
