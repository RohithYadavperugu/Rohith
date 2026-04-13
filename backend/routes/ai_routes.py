from fastapi import APIRouter, HTTPException
from database import db
import os
import json
import re
import uuid

ai_router = APIRouter(tags=["ai"])


@ai_router.post("/recommendations")
async def get_recommendations(data: dict):
    product_id = data.get("product_id")
    product_name = data.get("product_name", "")
    category = data.get("category", "")

    # Get all products
    all_products = []
    async for doc in db.products.find({"is_available": True}).limit(50):
        doc["_id"] = str(doc["_id"])
        all_products.append(doc)

    if not all_products:
        return {"recommendations": []}

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage

        api_key = os.environ.get("EMERGENT_LLM_KEY", "")
        if not api_key:
            raise Exception("No API key")

        chat = LlmChat(
            api_key=api_key,
            session_id=f"rec-{uuid.uuid4()}",
            system_message="You are a bakery recommendation system. Suggest similar or complementary products."
        ).with_model("gemini", "gemini-2.5-flash")

        product_list = "\n".join([
            f"- {p['name']} ({p['category']}): ₹{p['price']}"
            for p in all_products if p.get("name") != product_name
        ][:25])

        msg = UserMessage(text=f"""Customer is viewing: {product_name} (Category: {category})

Available products:
{product_list}

Suggest 4 product names from the list that complement or are similar to {product_name}.
Return ONLY a JSON array of names, like: ["Product 1", "Product 2", "Product 3", "Product 4"]""")

        response = await chat.send_message(msg)
        match = re.search(r'\[.*?\]', response, re.DOTALL)
        if match:
            names = json.loads(match.group())
            recs = [p for p in all_products if p.get("name") in names and p.get("_id") != product_id][:4]
            return {"recommendations": recs}
    except Exception as e:
        print(f"AI recommendation error: {e}")

    # Fallback: same category or random
    fallback = [p for p in all_products if p.get("category") == category and p.get("_id") != product_id][:4]
    if len(fallback) < 4:
        others = [p for p in all_products if p.get("_id") != product_id and p not in fallback]
        fallback.extend(others[:4 - len(fallback)])
    return {"recommendations": fallback[:4]}
