from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import text, select
from sqlalchemy.orm import Session, selectinload
from fastapi.middleware.cors import CORSMiddleware

from app.database import get_db
from app.models import Category, Product
from app.schemas import CategoryOut, ProductOut, ProductDetailOut
from decimal import Decimal

from app.database import Base, engine
from app.models import Cart, CartItem
from app.schemas import CartOut, CartItemCreate, CartItemUpdate

from backend.app.payments import router as payments_router

app = FastAPI()
app.include_router(payments_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/health/db")
def health_db(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"database": "ok"}

@app.get("/api/categories", response_model=list[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    categories = db.execute(
        select(Category).options(selectinload(Category.products))
    ).scalars().all()
    return categories

@app.get("/api/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)):
    return db.scalars(select(Product).order_by(Product.name)).all()

@app.get("/api/products/{product_id}", response_model=ProductDetailOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

def get_guest_cart(db: Session, guest_id: str):
    cart = db.scalar(
        select(Cart)
        .options(
            selectinload(Cart.items)
            .selectinload(CartItem.product)
        )
        .where(Cart.guest_id == guest_id)
    )

    if not cart:
        cart = Cart(guest_id=guest_id)
        db.add(cart)
        db.commit()

        cart = db.scalar(
            select(Cart)
            .options(
                selectinload(Cart.items)
                .selectinload(CartItem.product)
            )
            .where(Cart.guest_id == guest_id)
        )

    return cart


def cart_response(cart: Cart):
    total = sum(
        (item.product.price * item.quantity for item in cart.items),
        Decimal("0.00")
    )

    return {
        "id": cart.id,
        "guest_id": cart.guest_id,
        "items": cart.items,
        "total": total
    }


@app.get("/api/cart", response_model=CartOut)
def get_cart(guest_id: str, db: Session = Depends(get_db)):
    cart = get_guest_cart(db, guest_id)
    return cart_response(cart)


@app.post("/api/cart/items", response_model=CartOut)
def add_to_cart(
    data: CartItemCreate,
    db: Session = Depends(get_db)
):
    product = db.get(Product, data.product_id)

    if not product:
        raise HTTPException(404, "Product not found")

    cart = get_guest_cart(db, data.guest_id)

    existing_item = next(
        (item for item in cart.items
         if item.product_id == data.product_id),
        None
    )

    new_quantity = (
        existing_item.quantity + data.quantity
        if existing_item else data.quantity
    )

    if new_quantity > product.stock:
        raise HTTPException(400, "Not enough stock available")

    if existing_item:
        existing_item.quantity = new_quantity
    else:
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=data.product_id,
                quantity=data.quantity
            )
        )

    db.commit()

    cart = get_guest_cart(db, data.guest_id)
    return cart_response(cart)


@app.put("/api/cart/items/{item_id}", response_model=CartOut)
def update_cart_item(
    item_id: int,
    data: CartItemUpdate,
    db: Session = Depends(get_db)
):
    cart = get_guest_cart(db, data.guest_id)

    item = next(
        (item for item in cart.items if item.id == item_id),
        None
    )

    if not item:
        raise HTTPException(404, "Cart item not found")

    if data.quantity > item.product.stock:
        raise HTTPException(400, "Not enough stock available")

    item.quantity = data.quantity
    db.commit()

    cart = get_guest_cart(db, data.guest_id)
    return cart_response(cart)


@app.delete("/api/cart/items/{item_id}", response_model=CartOut)
def remove_cart_item(
    item_id: int,
    guest_id: str,
    db: Session = Depends(get_db)
):
    cart = get_guest_cart(db, guest_id)

    item = next(
        (item for item in cart.items if item.id == item_id),
        None
    )

    if not item:
        raise HTTPException(404, "Cart item not found")

    db.delete(item)
    db.commit()

    cart = get_guest_cart(db, guest_id)
    return cart_response(cart)


@app.delete("/api/cart")
def clear_cart(guest_id: str, db: Session = Depends(get_db)):
    cart = get_guest_cart(db, guest_id)

    for item in cart.items:
        db.delete(item)

    db.commit()

    return {"message": "Cart cleared successfully"}
