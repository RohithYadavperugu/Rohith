from fastapi import APIRouter, HTTPException, Request
from bson import ObjectId
from datetime import datetime, timezone, timedelta
from database import db
from auth import get_admin_user
from models import StaffCreate, StaffUpdate

admin_router = APIRouter(tags=["admin"])


@admin_router.get("/analytics")
async def get_analytics(request: Request):
    await get_admin_user(request)

    now = datetime.now(timezone.utc)
    thirty_days_ago = (now - timedelta(days=30)).isoformat()
    seven_days_ago = (now - timedelta(days=7)).isoformat()

    # Total stats
    total_orders = await db.orders.count_documents({})
    total_customers = await db.users.count_documents({"role": "customer"})
    total_products = await db.products.count_documents({})

    # Revenue
    revenue_pipeline = [
        {"$match": {"payment_status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$total"}}}
    ]
    revenue_result = await db.orders.aggregate(revenue_pipeline).to_list(1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0

    # Recent revenue (30 days)
    monthly_revenue_pipeline = [
        {"$match": {"payment_status": "paid", "created_at": {"$gte": thirty_days_ago}}},
        {"$group": {"_id": None, "total": {"$sum": "$total"}}}
    ]
    monthly_rev_result = await db.orders.aggregate(monthly_revenue_pipeline).to_list(1)
    monthly_revenue = monthly_rev_result[0]["total"] if monthly_rev_result else 0

    # Daily revenue for chart (last 7 days)
    daily_revenue = []
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
        day_end = day.replace(hour=23, minute=59, second=59, microsecond=0).isoformat()
        day_pipeline = [
            {"$match": {"payment_status": "paid", "created_at": {"$gte": day_start, "$lte": day_end}}},
            {"$group": {"_id": None, "revenue": {"$sum": "$total"}, "count": {"$sum": 1}}}
        ]
        day_result = await db.orders.aggregate(day_pipeline).to_list(1)
        daily_revenue.append({
            "date": day.strftime("%b %d"),
            "revenue": day_result[0]["revenue"] if day_result else 0,
            "orders": day_result[0]["count"] if day_result else 0
        })

    # Orders by status
    status_pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    status_result = await db.orders.aggregate(status_pipeline).to_list(10)
    orders_by_status = [{"status": r["_id"], "count": r["count"]} for r in status_result]

    # Best sellers
    best_sellers_pipeline = [
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.name", "total_qty": {"$sum": "$items.quantity"}, "revenue": {"$sum": {"$multiply": ["$items.price", "$items.quantity"]}}}},
        {"$sort": {"total_qty": -1}},
        {"$limit": 5}
    ]
    best_sellers = await db.orders.aggregate(best_sellers_pipeline).to_list(5)
    best_sellers_list = [{"name": r["_id"], "quantity": r["total_qty"], "revenue": r["revenue"]} for r in best_sellers]

    # Recent orders
    recent_orders = []
    async for doc in db.orders.find({}).sort("created_at", -1).limit(5):
        doc["_id"] = str(doc["_id"])
        recent_orders.append(doc)

    return {
        "total_revenue": total_revenue,
        "monthly_revenue": monthly_revenue,
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "daily_revenue": daily_revenue,
        "orders_by_status": orders_by_status,
        "best_sellers": best_sellers_list,
        "recent_orders": recent_orders
    }


@admin_router.get("/staff")
async def get_staff(request: Request):
    await get_admin_user(request)
    staff = []
    async for doc in db.staff.find({}):
        doc["_id"] = str(doc["_id"])
        staff.append(doc)
    return staff


@admin_router.post("/staff")
async def add_staff(data: StaffCreate, request: Request):
    await get_admin_user(request)
    doc = data.model_dump()
    doc["is_active"] = True
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.staff.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return doc


@admin_router.put("/staff/{staff_id}")
async def update_staff(staff_id: str, data: StaffUpdate, request: Request):
    await get_admin_user(request)
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data")
    try:
        result = await db.staff.update_one({"_id": ObjectId(staff_id)}, {"$set": update_data})
    except Exception:
        raise HTTPException(status_code=404, detail="Staff not found")
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    doc = await db.staff.find_one({"_id": ObjectId(staff_id)})
    doc["_id"] = str(doc["_id"])
    return doc


@admin_router.delete("/staff/{staff_id}")
async def delete_staff(staff_id: str, request: Request):
    await get_admin_user(request)
    try:
        result = await db.staff.delete_one({"_id": ObjectId(staff_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Staff not found")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    return {"message": "Staff deleted"}


@admin_router.get("/reports/daily")
async def daily_report(request: Request):
    await get_admin_user(request)
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0).isoformat()

    pipeline = [
        {"$match": {"created_at": {"$gte": today_start}}},
        {"$group": {
            "_id": None,
            "total_revenue": {"$sum": "$total"},
            "total_orders": {"$sum": 1},
            "avg_order_value": {"$avg": "$total"}
        }}
    ]
    result = await db.orders.aggregate(pipeline).to_list(1)
    stats = result[0] if result else {"total_revenue": 0, "total_orders": 0, "avg_order_value": 0}
    stats.pop("_id", None)

    # Product-wise breakdown
    product_pipeline = [
        {"$match": {"created_at": {"$gte": today_start}}},
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.name", "qty": {"$sum": "$items.quantity"}, "revenue": {"$sum": {"$multiply": ["$items.price", "$items.quantity"]}}}},
        {"$sort": {"revenue": -1}},
        {"$limit": 10}
    ]
    products = await db.orders.aggregate(product_pipeline).to_list(10)
    stats["top_products"] = [{"name": p["_id"], "qty": p["qty"], "revenue": p["revenue"]} for p in products]
    stats["date"] = now.strftime("%Y-%m-%d")
    return stats


@admin_router.get("/reports/monthly")
async def monthly_report(request: Request):
    await get_admin_user(request)
    now = datetime.now(timezone.utc)
    monthly_data = []
    for i in range(5, -1, -1):
        month_start = (now.replace(day=1) - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        if i == 0:
            month_end = now
        else:
            next_month = month_start.replace(month=month_start.month % 12 + 1) if month_start.month < 12 else month_start.replace(year=month_start.year + 1, month=1)
            month_end = next_month - timedelta(seconds=1)
        pipeline = [
            {"$match": {"created_at": {"$gte": month_start.isoformat(), "$lte": month_end.isoformat()}}},
            {"$group": {"_id": None, "revenue": {"$sum": "$total"}, "orders": {"$sum": 1}}}
        ]
        result = await db.orders.aggregate(pipeline).to_list(1)
        monthly_data.append({
            "month": month_start.strftime("%b %Y"),
            "revenue": result[0]["revenue"] if result else 0,
            "orders": result[0]["orders"] if result else 0
        })
    return monthly_data


@admin_router.get("/inventory-alerts")
async def inventory_alerts(request: Request):
    await get_admin_user(request)
    low_stock = []
    async for doc in db.products.find({"stock": {"$lte": 5}, "is_available": True}):
        doc["_id"] = str(doc["_id"])
        low_stock.append(doc)
    return {"low_stock": low_stock, "count": len(low_stock)}
