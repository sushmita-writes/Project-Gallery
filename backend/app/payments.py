import base64, hashlib, hmac, os, uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Order, OrderItem, Product

import json

import httpx
from fastapi.responses import RedirectResponse
from sqlalchemy import select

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

@router.get("/success")
def success(data: str, db: Session = Depends(get_db)):
    try:
        body = json.loads(base64.b64decode(data), parse_float=str)
        fields = body["signed_field_names"].split(",")
        message = ",".join(f"{f}={body[f]}" for f in fields)
        valid = hmac.compare_digest(sign(message), body["signature"])
    except (ValueError, KeyError, TypeError, AttributeError):
        raise HTTPException(400, "Invalid payment data")
    if not valid:
        raise HTTPException(400, "Invalid signature")

    order = db.scalar(select(Order).where(
        Order.transaction_uuid == body.get("transaction_uuid")))
    if not order:
        raise HTTPException(404, "Order not found")

    # ask eSewa directly, using the values we stored
    try:
        response = httpx.get(
            "https://rc.esewa.com.np/api/epay/transaction/status/",
            params={"product_code": CODE,
                    "total_amount": str(order.total),
                    "transaction_uuid": order.transaction_uuid},
            timeout=10)
        status = response.json().get("status")
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Could not reach eSewa to confirm payment")

    if status != "COMPLETE":
        return RedirectResponse("http://localhost:5173/payment/failure")

    order.status = "PAID"
    db.commit()
    return RedirectResponse("http://localhost:5173/payment/success")