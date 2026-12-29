from decimal import Decimal
from pydantic import BaseModel, ConfigDict
from pydantic import Field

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


class CartItemCreate(BaseModel):
    guest_id: str
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartItemUpdate(BaseModel):
    guest_id: str
    quantity: int = Field(ge=1)


class CartItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    quantity: int
    product: ProductOut


class CartOut(BaseModel):
    id: int
    guest_id: str
    items: list[CartItemOut]
    total: Decimal
