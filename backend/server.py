from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from datetime import datetime, timezone

from database import db, client as db_client
from auth import auth_router, seed_admin
from routes.products import products_router
from routes.orders import orders_router
from routes.admin import admin_router
from routes.ai_routes import ai_router

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI(title="PVS Bakers API", version="1.0.0")

FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:3000')
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:3000", "https://bakery-delivery-14.preview.emergentagent.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/auth")
app.include_router(products_router, prefix="/api/products")
app.include_router(orders_router, prefix="/api/orders")
app.include_router(admin_router, prefix="/api/admin")
app.include_router(ai_router, prefix="/api/ai")


@app.on_event("startup")
async def startup():
    try:
        await db.users.create_index("email", unique=True)
        await db.orders.create_index("user_id")
        await db.reviews.create_index([("product_id", 1), ("user_id", 1)])
        await seed_admin()
        count = await db.products.count_documents({})
        if count == 0:
            await seed_products()
        logger.info("Startup complete")
    except Exception as e:
        logger.error(f"Startup error: {e}")


async def seed_products():
    products = [
        {"name": "Veg Puff", "category": "puffs_snacks", "price": 15, "description": "Crispy golden puff filled with spiced vegetables. Fresh baked every morning.", "image_url": "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=500&q=80", "stock": 50, "is_best_seller": True, "is_featured": False, "is_new_arrival": False, "is_available": True, "rating": 4.5, "reviews_count": 12, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Egg Puff", "category": "puffs_snacks", "price": 20, "description": "Buttery flaky pastry with a perfectly cooked egg. A morning classic.", "image_url": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&q=80", "stock": 40, "is_best_seller": True, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.7, "reviews_count": 18, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Chicken Puff", "category": "puffs_snacks", "price": 25, "description": "Savory spiced chicken filling wrapped in crispy golden puff pastry.", "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80", "stock": 30, "is_best_seller": False, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.8, "reviews_count": 25, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Veg Samosa", "category": "puffs_snacks", "price": 12, "description": "Classic triangular pastry stuffed with spiced potatoes and peas.", "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&q=80", "stock": 60, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.4, "reviews_count": 8, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Chocolate Truffle Cake", "category": "cakes", "price": 650, "description": "Rich dark chocolate layers with velvety smooth truffle frosting. A decadent celebration.", "image_url": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80", "stock": 10, "is_best_seller": True, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.9, "reviews_count": 45, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Black Forest Cake", "category": "cakes", "price": 550, "description": "Classic German Black Forest with cherries, cream and chocolate shavings.", "image_url": "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=500&q=80", "stock": 8, "is_best_seller": False, "is_featured": False, "is_new_arrival": False, "is_available": True, "rating": 4.7, "reviews_count": 32, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Red Velvet Cake", "category": "cakes", "price": 700, "description": "Velvety crimson cake with silky cream cheese frosting. Pure indulgence.", "image_url": "https://images.unsplash.com/photo-1586788224331-947f68671cf1?w=500&q=80", "stock": 6, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.8, "reviews_count": 28, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Vanilla Sponge Cake", "category": "cakes", "price": 450, "description": "Light airy vanilla sponge layers with fresh whipped cream and fruit.", "image_url": "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=500&q=80", "stock": 12, "is_best_seller": False, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.5, "reviews_count": 20, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Mango Cake", "category": "cakes", "price": 600, "description": "Tropical mango sponge with fresh mango cream frosting. Summer in every bite.", "image_url": "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=500&q=80", "stock": 7, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.6, "reviews_count": 15, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "White Bread", "category": "baked_goods", "price": 45, "description": "Freshly baked soft white bread — a daily staple from our heritage oven.", "image_url": "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&q=80", "stock": 20, "is_best_seller": True, "is_featured": False, "is_new_arrival": False, "is_available": True, "rating": 4.3, "reviews_count": 55, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Butter Croissant", "category": "baked_goods", "price": 60, "description": "Flaky, buttery French-style croissant baked fresh every morning.", "image_url": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&q=80", "stock": 15, "is_best_seller": False, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.6, "reviews_count": 38, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Garlic Bread", "category": "baked_goods", "price": 80, "description": "Oven-toasted bread with herb butter and roasted garlic. Perfectly crispy.", "image_url": "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&q=80", "stock": 18, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.5, "reviews_count": 15, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Multigrain Bread", "category": "baked_goods", "price": 65, "description": "Wholesome multigrain bread packed with seeds and whole grains for health.", "image_url": "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&q=80", "stock": 12, "is_best_seller": False, "is_featured": False, "is_new_arrival": False, "is_available": True, "rating": 4.4, "reviews_count": 22, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Chocolate Ice Cream", "category": "ice_creams", "price": 90, "description": "Rich, creamy Belgian chocolate ice cream. Intense dark chocolate flavor.", "image_url": "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500&q=80", "stock": 25, "is_best_seller": True, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.6, "reviews_count": 42, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Vanilla Ice Cream", "category": "ice_creams", "price": 80, "description": "Classic pure Madagascar vanilla bean ice cream. Smooth and aromatic.", "image_url": "https://images.unsplash.com/photo-1463453091185-61582044d556?w=500&q=80", "stock": 30, "is_best_seller": False, "is_featured": False, "is_new_arrival": False, "is_available": True, "rating": 4.4, "reviews_count": 30, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Strawberry Ice Cream", "category": "ice_creams", "price": 85, "description": "Fresh strawberry ice cream with real fruit pieces. Fruity and refreshing.", "image_url": "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=500&q=80", "stock": 20, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.5, "reviews_count": 18, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Butterscotch Ice Cream", "category": "ice_creams", "price": 95, "description": "Creamy butterscotch ice cream with a warm caramel undertone.", "image_url": "https://images.unsplash.com/photo-1463453091185-61582044d556?w=500&q=80", "stock": 15, "is_best_seller": False, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.7, "reviews_count": 24, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Mango Milkshake", "category": "cool_drinks", "price": 80, "description": "Fresh Alphonso mango blended with creamy full-fat milk. Tropical delight.", "image_url": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80", "stock": 20, "is_best_seller": True, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.7, "reviews_count": 35, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Chocolate Milkshake", "category": "cool_drinks", "price": 90, "description": "Thick, rich chocolate milkshake topped with whipped cream.", "image_url": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80", "stock": 20, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.5, "reviews_count": 28, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Lemon Soda", "category": "cool_drinks", "price": 40, "description": "Zingy chilled lemon soda with fresh mint leaves and ice.", "image_url": "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500&q=80", "stock": 40, "is_best_seller": False, "is_featured": False, "is_new_arrival": False, "is_available": True, "rating": 4.3, "reviews_count": 20, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Fresh Lime Soda", "category": "cool_drinks", "price": 45, "description": "Freshly squeezed lime soda — choose sweet, salt, or masala.", "image_url": "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500&q=80", "stock": 35, "is_best_seller": False, "is_featured": True, "is_new_arrival": False, "is_available": True, "rating": 4.4, "reviews_count": 16, "created_at": datetime.now(timezone.utc).isoformat()},
        {"name": "Oreo Milkshake", "category": "cool_drinks", "price": 100, "description": "Indulgent milkshake blended with crushed Oreo cookies and vanilla ice cream.", "image_url": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80", "stock": 15, "is_best_seller": False, "is_featured": False, "is_new_arrival": True, "is_available": True, "rating": 4.8, "reviews_count": 22, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.products.insert_many(products)
    logger.info(f"Seeded {len(products)} products")


@app.on_event("shutdown")
async def shutdown():
    db_client.close()
