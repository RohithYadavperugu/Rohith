from fastapi import APIRouter, HTTPException, Request, Query
from typing import Optional
from bson import ObjectId
from datetime import datetime, timezone
from database import db
from auth import get_current_user, get_admin_user
from models import ProductCreate, ProductUpdate, ReviewCreate

products_router = APIRouter(tags=["products"])

CATEGORIES = [
    {"id": "puffs_snacks", "name": "Puffs & Snacks", "icon": "croissant"},
    {"id": "cakes", "name": "Cakes", "icon": "cake"},
    {"id": "baked_goods", "name": "Baked Goods", "icon": "bread"},
    {"id": "ice_creams", "name": "Ice Creams", "icon": "icecream"},
    {"id": "cool_drinks", "name": "Cool Drinks", "icon": "glass-water"},
]


@products_router.get("/categories")
async def get_categories():
    return CATEGORIES


@products_router.get("")
async def get_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = "name",
    featured: Optional[bool] = None,
    best_seller: Optional[bool] = None,
    new_arrival: Optional[bool] = None,
    page: int = 1,
    limit: int = 20
):
    query = {}
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    price_query = {}
    if min_price is not None:
        price_query["$gte"] = min_price
    if max_price is not None:
        price_query["$lte"] = max_price
    if price_query:
        query["price"] = price_query
    if featured is True:
        query["is_featured"] = True
    if best_seller is True:
        query["is_best_seller"] = True
    if new_arrival is True:
        query["is_new_arrival"] = True

    sort_map = {
        "name": [("name", 1)],
        "price_asc": [("price", 1)],
        "price_desc": [("price", -1)],
        "rating": [("rating", -1)],
        "newest": [("created_at", -1)],
    }
    sort_order = sort_map.get(sort, [("name", 1)])

    skip = (page - 1) * limit
    total = await db.products.count_documents(query)
    cursor = db.products.find(query).sort(sort_order).skip(skip).limit(limit)
    products = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        products.append(doc)

    return {"products": products, "total": total, "page": page, "pages": (total + limit - 1) // limit}


@products_router.get("/{product_id}")
async def get_product(product_id: str):
    try:
        doc = await db.products.find_one({"_id": ObjectId(product_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Product not found")
    if not doc:
        raise HTTPException(status_code=404, detail="Product not found")
    doc["_id"] = str(doc["_id"])
    reviews = []
    async for r in db.reviews.find({"product_id": product_id}).sort("created_at", -1).limit(10):
        r["_id"] = str(r["_id"])
        reviews.append(r)
    doc["reviews"] = reviews
    return doc


@products_router.post("")
async def create_product(data: ProductCreate, request: Request):
    await get_admin_user(request)
    doc = data.model_dump()
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["rating"] = 0.0
    doc["reviews_count"] = 0
    result = await db.products.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return doc


@products_router.put("/{product_id}")
async def update_product(product_id: str, data: ProductUpdate, request: Request):
    await get_admin_user(request)
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")
    try:
        result = await db.products.update_one(
            {"_id": ObjectId(product_id)},
            {"$set": update_data}
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Product not found")
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    doc = await db.products.find_one({"_id": ObjectId(product_id)})
    doc["_id"] = str(doc["_id"])
    return doc


@products_router.delete("/{product_id}")
async def delete_product(product_id: str, request: Request):
    await get_admin_user(request)
    try:
        result = await db.products.delete_one({"_id": ObjectId(product_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Product not found")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}


@products_router.post("/{product_id}/reviews")
async def add_review(product_id: str, data: ReviewCreate, request: Request):
    user = await get_current_user(request)
    if not (1 <= data.rating <= 5):
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    existing = await db.reviews.find_one({"product_id": product_id, "user_id": user["_id"]})
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this product")

    doc = {
        "product_id": product_id,
        "user_id": user["_id"],
        "user_name": user.get("name", "Anonymous"),
        "rating": data.rating,
        "comment": data.comment,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.reviews.insert_one(doc)
    doc["_id"] = str(result.inserted_id)

    reviews = await db.reviews.find({"product_id": product_id}).to_list(1000)
    if reviews:
        avg_rating = sum(r["rating"] for r in reviews) / len(reviews)
        await db.products.update_one(
            {"_id": ObjectId(product_id)},
            {"$set": {"rating": round(avg_rating, 1), "reviews_count": len(reviews)}}
        )
    return doc
