import base64, hashlib, hmac, os, uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Order, OrderItem, Product

router = APIRouter(prefix="/api/payments/esewa")
SECRET = os.environ["ESEWA_SECRET_KEY"]
CODE = "EPAYTEST"

class CartItem(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)

class Cart(BaseModel):
    items: list[CartItem] = Field(min_length=1)

def sign(message: str) -> str:
    digest = hmac.new(SECRET.encode(), message.encode(), hashlib.sha256).digest()
    return base64.b64encode(digest).decode()

@router.post("/checkout")
def checkout(cart: Cart, db: Session = Depends(get_db)):
    order = Order(transaction_uuid=str(uuid.uuid4()), total=0)
    for item in cart.items:
        product = db.get(Product, item.product_id)
        if not product or product.stock < item.quantity:
            raise HTTPException(400, "Product unavailable")
        order.total += product.price * item.quantity
        order.items.append(OrderItem(
            product_id=product.id, quantity=item.quantity, unit_price=product.price))
    db.add(order)
    db.commit()

    total = str(order.total)
    message = f"total_amount={total},transaction_uuid={order.transaction_uuid},product_code={CODE}"
    return {
        "url": "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
        "fields": {
            "amount": total,
            "tax_amount": "0",
            "product_service_charge": "0",
            "product_delivery_charge": "0",
            "total_amount": total,
            "transaction_uuid": order.transaction_uuid,
            "product_code": CODE,
            "success_url": "http://localhost:8000/api/payments/esewa/success",
            "failure_url": "http://localhost:5173/payment/failure",
            "signed_field_names": "total_amount,transaction_uuid,product_code",
            "signature": sign(message),
        },
    }