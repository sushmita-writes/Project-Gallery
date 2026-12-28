from decimal import Decimal
from sqlalchemy import delete

from app.database import SessionLocal
from app.models import Category, Product
from seed_data import DATA

with SessionLocal() as db:
    db.execute(delete(Product))
    db.execute(delete(Category))

    for name, rows in DATA.items():
        category = Category(name=name, slug=name.lower())
        for name, artist, description, price, image, stock in rows:
            category.products.append(Product(
                name=name, artist=artist, description=description,
                price=Decimal(price), image_url=f"/images/{image}", stock=stock,
            ))
        db.add(category)

    db.commit()
    print("Seeded")