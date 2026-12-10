from django.db import models
from core.models import BaseModel


class Company(BaseModel):
    name = models.CharField(max_length=150)
    gst_number = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)

    def __str__(self): return self.name


class Plant(BaseModel):          # plant / unit
    company = models.ForeignKey(Company, on_delete=models.PROTECT, related_name="plants")
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=150)
    address = models.TextField(blank=True)

    def __str__(self): return f"{self.code} - {self.name}"


class Supplier(BaseModel):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=150)
    contact_person = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)

    def __str__(self): return self.name


class Customer(BaseModel):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=150)
    contact_person = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    credit_limit = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    def __str__(self): return self.name


class UOM(BaseModel):
    code = models.CharField(max_length=10, unique=True)   # KG, LTR, TON, PCS
    name = models.CharField(max_length=50)

    def __str__(self): return self.code


class Item(BaseModel):
    """Raw material (groundnut, sesame...) + finished product (oil 1L, 5L...) + by-product (cake)."""
    class ItemType(models.TextChoices):
        RAW = "RAW", "Raw Material"
        FINISHED = "FINISHED", "Finished Product"
        BYPRODUCT = "BYPRODUCT", "By-product"
        PACKING = "PACKING", "Packing Material"

    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=150)
    item_type = models.CharField(max_length=15, choices=ItemType.choices)
    uom = models.ForeignKey(UOM, on_delete=models.PROTECT, related_name="items")
    specification = models.TextField(blank=True)     # moisture %, oil content % ...
    pack_size = models.DecimalField(max_digits=10, decimal_places=3, null=True, blank=True)
    min_stock = models.DecimalField(max_digits=12, decimal_places=3, default=0)   # Bhavya alerts-ku
    max_stock = models.DecimalField(max_digits=12, decimal_places=3, default=0)
    standard_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    def __str__(self): return f"{self.code} - {self.name}"
