from fastapi import APIRouter, HTTPException, Request, Query
from typing import Optional
from bson import ObjectId
from datetime import datetime, timezone
from database import db
from auth import get_current_user, get_admin_user
from models import OrderCreate, CouponValidate

orders_router = APIRouter(tags=["orders"])

ORDER_STATUSES = ["pending", "preparing", "out_for_delivery", "delivered", "cancelled"]

COUPONS = {
    "WELCOME10": {"type": "percent", "value": 10, "min_order": 100, "description": "10% off on your first order"},
    "FLAT50": {"type": "flat", "value": 50, "min_order": 200, "description": "Flat ₹50 off"},
    "CAKE20": {"type": "percent", "value": 20, "min_order": 500, "description": "20% off on orders above ₹500"},
    "BAKE15": {"type": "percent", "value": 15, "min_order": 150, "description": "15% off on baked goods"},
}


@orders_router.post("/validate-coupon")
async def validate_coupon(data: CouponValidate):
    code = data.coupon_code.upper().strip()
    coupon = COUPONS.get(code)
    if not coupon:
        raise HTTPException(status_code=400, detail="Invalid coupon code")
    if data.order_total < coupon["min_order"]:
        raise HTTPException(status_code=400, detail=f"Minimum order amount is ₹{coupon['min_order']}")

    if coupon["type"] == "percent":
        discount = round(data.order_total * coupon["value"] / 100, 2)
    else:
        discount = coupon["value"]

    return {
        "valid": True,
        "code": code,
        "discount": discount,
        "description": coupon["description"],
        "final_total": max(0, data.order_total - discount)
    }


@orders_router.post("")
async def create_order(data: OrderCreate, request: Request):
    user = await get_current_user(request)

    subtotal = sum(item.price * item.quantity for item in data.items)
    discount = data.discount or 0
    delivery_fee = 0 if subtotal >= 500 else 40
    total = subtotal - discount + delivery_fee

    order_doc = {
        "user_id": user["_id"],
        "user_name": user.get("name"),
        "user_email": user.get("email"),
        "items": [item.model_dump() for item in data.items],
        "subtotal": subtotal,
        "discount": discount,
        "delivery_fee": delivery_fee,
        "total": total,
        "status": "pending",
        "payment_method": data.payment_method,
        "payment_status": "paid",
        "delivery_address": data.delivery_address.model_dump(),
        "coupon_code": data.coupon_code,
        "notes": data.notes,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }

    result = await db.orders.insert_one(order_doc)
    order_doc["_id"] = str(result.inserted_id)

    # Update stock
    for item in data.items:
        try:
            await db.products.update_one(
                {"_id": ObjectId(item.product_id)},
                {"$inc": {"stock": -item.quantity}}
            )
        except Exception:
            pass

    return order_doc


@orders_router.get("/my")
async def get_my_orders(request: Request, page: int = 1, limit: int = 10):
    user = await get_current_user(request)
    skip = (page - 1) * limit
    total = await db.orders.count_documents({"user_id": user["_id"]})
    cursor = db.orders.find({"user_id": user["_id"]}).sort("created_at", -1).skip(skip).limit(limit)
    orders = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        orders.append(doc)
    return {"orders": orders, "total": total}


@orders_router.get("")
async def get_all_orders(
    request: Request,
    status: Optional[str] = None,
    page: int = 1,
    limit: int = 20
):
    await get_admin_user(request)
    query = {}
    if status:
        query["status"] = status
    skip = (page - 1) * limit
    total = await db.orders.count_documents(query)
    cursor = db.orders.find(query).sort("created_at", -1).skip(skip).limit(limit)
    orders = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        orders.append(doc)
    return {"orders": orders, "total": total, "page": page}


@orders_router.get("/{order_id}")
async def get_order(order_id: str, request: Request):
    user = await get_current_user(request)
    try:
        doc = await db.orders.find_one({"_id": ObjectId(order_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Order not found")
    if not doc:
        raise HTTPException(status_code=404, detail="Order not found")
    doc["_id"] = str(doc["_id"])
    if user.get("role") != "admin" and doc["user_id"] != user["_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    return doc


@orders_router.patch("/{order_id}/status")
async def update_order_status(order_id: str, request: Request):
    await get_admin_user(request)
    body = await request.json()
    new_status = body.get("status")
    if new_status not in ORDER_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {ORDER_STATUSES}")
    try:
        result = await db.orders.update_one(
            {"_id": ObjectId(order_id)},
            {"$set": {"status": new_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Order not found")
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    doc = await db.orders.find_one({"_id": ObjectId(order_id)})
    doc["_id"] = str(doc["_id"])
    return doc
