from decimal import Decimal
from pydantic import BaseModel, ConfigDict

class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    artist: str
    price: Decimal
    image_url: str
    stock: int
    description: str | None

class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    products: list[ProductOut]

class CategoryName(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    name: str

class ProductDetailOut(ProductOut):
    description: str | None
    stock: int
    category: CategoryName | None