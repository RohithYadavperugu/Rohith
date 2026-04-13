import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://bakery-delivery-14.preview.emergentagent.com').rstrip('/')


# ---- Auth Tests ----
class TestAuth:
    """Authentication endpoint tests - uses httpOnly cookies"""

    def test_admin_login(self):
        session = requests.Session()
        r = session.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@pvsbakers.com", "password": "admin123"})
        assert r.status_code == 200, f"Admin login failed: {r.text}"
        data = r.json()
        assert "id" in data
        assert data["role"] == "admin"
        # Token should be in cookies (httpOnly)
        assert "access_token" in session.cookies or r.headers.get("set-cookie")
        print(f"Admin login OK: {data['email']}")

    def test_register_customer(self):
        session = requests.Session()
        email = f"TEST_customer_{int(time.time())}@test.com"
        r = session.post(f"{BASE_URL}/api/auth/register", json={"email": email, "password": "Test1234!", "name": "Test Customer"})
        assert r.status_code in [200, 201], f"Register failed: {r.text}"
        data = r.json()
        assert "id" in data
        # Server lowercases email
        assert data["email"] == email.lower()
        print(f"Register OK: {email}")

    def test_login_invalid_credentials(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "wrong@test.com", "password": "wrongpass"})
        assert r.status_code in [400, 401, 422], f"Expected error, got: {r.status_code}"
        print("Invalid login correctly rejected")

    def test_get_profile(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 200, f"Profile fetch failed: {r.text}"
        data = r.json()
        assert "email" in data
        print(f"Profile OK: {data['email']}")

    def test_logout(self):
        # Use separate session to not affect admin_session fixture
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@pvsbakers.com", "password": "admin123"})
        r = session.post(f"{BASE_URL}/api/auth/logout")
        assert r.status_code == 200
        print("Logout OK")


# ---- Product Tests ----
class TestProducts:
    """Product endpoint tests"""

    def test_list_products(self):
        r = requests.get(f"{BASE_URL}/api/products")
        assert r.status_code == 200, f"Products list failed: {r.text}"
        data = r.json()
        products = data if isinstance(data, list) else data.get("products", [])
        assert len(products) > 0, "No products returned"
        print(f"Products list OK: {len(products)} items")

    def test_filter_by_category(self):
        r = requests.get(f"{BASE_URL}/api/products?category=cakes")
        assert r.status_code == 200
        data = r.json()
        products = data if isinstance(data, list) else data.get("products", [])
        assert len(products) > 0
        print(f"Category filter OK: {len(products)} cakes")

    def test_featured_products(self):
        r = requests.get(f"{BASE_URL}/api/products?featured=true")
        assert r.status_code == 200
        data = r.json()
        products = data if isinstance(data, list) else data.get("products", [])
        print(f"Featured products OK: {len(products)}")

    def test_best_sellers(self):
        r = requests.get(f"{BASE_URL}/api/products?best_seller=true")
        assert r.status_code == 200
        print("Best sellers OK")

    def test_get_single_product(self):
        r = requests.get(f"{BASE_URL}/api/products")
        products = r.json()
        if isinstance(products, dict):
            products = products.get("products", [])
        assert len(products) > 0
        pid = products[0].get("id") or str(products[0].get("_id"))
        r2 = requests.get(f"{BASE_URL}/api/products/{pid}")
        assert r2.status_code == 200
        print(f"Single product OK: {pid}")


# ---- Order Tests ----
class TestOrders:
    """Order endpoint tests"""

    def test_create_order(self, customer_session):
        # Get a product first
        r = requests.get(f"{BASE_URL}/api/products")
        products = r.json()
        if isinstance(products, dict):
            products = products.get("products", [])
        pid = products[0].get("id") or str(products[0].get("_id"))

        order_data = {
            "items": [{"product_id": pid, "quantity": 1, "price": products[0]["price"], "name": products[0]["name"]}],
            "delivery_address": {
                "full_name": "Test User",
                "phone": "9999999999",
                "address_line1": "123 Test St",
                "city": "Hyderabad",
                "pincode": "500001"
            },
            "payment_method": "mock_payment",
            "total_amount": products[0]["price"]
        }
        r2 = customer_session.post(f"{BASE_URL}/api/orders", json=order_data)
        assert r2.status_code in [200, 201], f"Create order failed: {r2.text}"
        data = r2.json()
        assert "_id" in data or "id" in data
        print(f"Order created OK")

    def test_list_my_orders(self, customer_session):
        r = customer_session.get(f"{BASE_URL}/api/orders/my")
        assert r.status_code == 200, f"List orders failed: {r.text}"
        print("List my orders OK")

    def test_validate_coupon(self):
        r = requests.post(f"{BASE_URL}/api/orders/validate-coupon", json={"coupon_code": "FLAT50", "order_total": 300})
        assert r.status_code == 200
        data = r.json()
        assert data["valid"] == True
        assert data["discount"] == 50
        print("Coupon validation OK")

    def test_invalid_coupon(self):
        r = requests.post(f"{BASE_URL}/api/orders/validate-coupon", json={"coupon_code": "INVALID", "order_total": 300})
        assert r.status_code == 400
        print("Invalid coupon correctly rejected")


# ---- Admin Tests ----
class TestAdmin:
    """Admin endpoint tests"""

    def test_admin_analytics(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/admin/analytics")
        assert r.status_code == 200, f"Admin analytics failed: {r.text}"
        data = r.json()
        assert "total_orders" in data
        assert "total_revenue" in data
        print("Admin analytics OK")

    def test_admin_all_orders(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/orders")
        assert r.status_code == 200, f"Admin orders failed: {r.text}"
        print("Admin all orders OK")

    def test_admin_staff_list(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/admin/staff")
        assert r.status_code == 200, f"Admin staff failed: {r.text}"
        print("Admin staff OK")

    def test_admin_add_staff(self, admin_session):
        staff_data = {"name": "TEST_Staff", "role": "baker", "salary": 20000, "phone": "8888888888"}
        r = admin_session.post(f"{BASE_URL}/api/admin/staff", json=staff_data)
        assert r.status_code in [200, 201], f"Add staff failed: {r.text}"
        data = r.json()
        assert data["name"] == "TEST_Staff"
        print("Add staff OK")

    def test_admin_add_product(self, admin_session):
        product_data = {
            "name": "TEST_Test Puff",
            "category": "puffs_snacks",
            "price": 20,
            "description": "Test product description",
            "stock": 10,
            "is_available": True
        }
        r = admin_session.post(f"{BASE_URL}/api/products", json=product_data)
        assert r.status_code in [200, 201], f"Add product failed: {r.text}"
        print("Add product OK")

    def test_update_order_status(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/orders")
        if r.status_code == 200:
            orders = r.json()
            orders_list = orders.get("orders", []) if isinstance(orders, dict) else orders
            if orders_list:
                oid = orders_list[0].get("_id") or orders_list[0].get("id")
                r2 = admin_session.patch(f"{BASE_URL}/api/orders/{oid}/status", json={"status": "confirmed"})
                # confirmed is not in valid statuses
                r3 = admin_session.patch(f"{BASE_URL}/api/orders/{oid}/status", json={"status": "preparing"})
                assert r3.status_code == 200, f"Update status failed: {r3.text}"
                print("Update order status OK")
            else:
                pytest.skip("No orders to update")
        else:
            pytest.skip("Could not fetch orders")

    def test_inventory_alerts(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/admin/inventory-alerts")
        assert r.status_code == 200
        print("Inventory alerts OK")


# ---- Fixtures ----
@pytest.fixture(scope="session")
def admin_session():
    session = requests.Session()
    r = session.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@pvsbakers.com", "password": "admin123"})
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.text}")
    return session


@pytest.fixture(scope="session")
def customer_session():
    session = requests.Session()
    email = f"TEST_cust_{int(time.time())}@test.com"
    r = session.post(f"{BASE_URL}/api/auth/register", json={"email": email, "password": "Test1234!", "name": "Test User"})
    if r.status_code not in [200, 201]:
        pytest.skip(f"Customer registration failed: {r.text}")
    return session
