import bcrypt
import jwt
import os
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Request, Response
from database import db
from models import UserCreate, UserLogin

JWT_SECRET = os.environ.get("JWT_SECRET", "fallback-secret-key")
JWT_ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
        "type": "access"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        from bson import ObjectId
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_admin_user(request: Request):
    user = await get_current_user(request)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@pvsbakers.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "PVS Admin",
            "role": "admin",
            "phone": "9999999999",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        print(f"Admin created: {admin_email}")
    elif not verify_password(admin_password, existing.get("password_hash", "")):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
        print(f"Admin password updated: {admin_email}")


auth_router = APIRouter(tags=["auth"])


@auth_router.post("/register")
async def register(data: UserCreate, response: Response):
    data.email = data.email.lower().strip()
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(data.password)
    user_doc = {
        "name": data.name,
        "email": data.email,
        "password_hash": hashed,
        "role": "customer",
        "phone": data.phone,
        "addresses": [],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    access_token = create_access_token(user_id, data.email)
    refresh_token = create_refresh_token(user_id)

    response.set_cookie("access_token", access_token, httponly=True, samesite="lax", max_age=86400)
    response.set_cookie("refresh_token", refresh_token, httponly=True, samesite="lax", max_age=604800)

    return {"id": user_id, "name": data.name, "email": data.email, "role": "customer", "phone": data.phone}


@auth_router.post("/login")
async def login(data: UserLogin, response: Response):
    data.email = data.email.lower().strip()
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    access_token = create_access_token(user_id, data.email)
    refresh_token = create_refresh_token(user_id)

    response.set_cookie("access_token", access_token, httponly=True, samesite="lax", max_age=86400)
    response.set_cookie("refresh_token", refresh_token, httponly=True, samesite="lax", max_age=604800)

    return {
        "id": user_id,
        "name": user.get("name"),
        "email": user.get("email"),
        "role": user.get("role", "customer"),
        "phone": user.get("phone")
    }


@auth_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    return {"message": "Logged out successfully"}


@auth_router.get("/me")
async def me(request: Request):
    return await get_current_user(request)


@auth_router.put("/profile")
async def update_profile(request: Request, data: dict):
    user = await get_current_user(request)
    from bson import ObjectId
    update_fields = {}
    if "name" in data:
        update_fields["name"] = data["name"]
    if "phone" in data:
        update_fields["phone"] = data["phone"]
    if update_fields:
        await db.users.update_one({"_id": ObjectId(user["_id"])}, {"$set": update_fields})
    updated = await db.users.find_one({"_id": ObjectId(user["_id"])})
    updated["_id"] = str(updated["_id"])
    updated.pop("password_hash", None)
    return updated
