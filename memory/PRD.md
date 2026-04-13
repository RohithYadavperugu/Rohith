# PVS Bakers - Product Requirements Document

## Overview
**PVS Bakers** is a full-stack bakery application (Swiggy/Zomato-like) for a Chennai-based bakery.
Built on React + FastAPI + MongoDB.

## Architecture
- **Frontend**: React.js with Tailwind CSS (dark bakery theme + golden accents)
- **Backend**: FastAPI, MongoDB (Motor async driver)
- **Auth**: JWT via httpOnly cookies (bcrypt password hashing)
- **Cart**: localStorage-based (client-side)
- **Payment**: Mock payment (Razorpay-style modal)
- **AI**: Gemini Flash via emergentintegrations for product recommendations

## Tech Stack
- Frontend: React 18, Tailwind CSS, Recharts, react-fast-marquee, Lucide React
- Backend: FastAPI, Motor (async MongoDB), bcrypt, PyJWT
- Fonts: Playfair Display (headings), Manrope (body)
- Theme: Dark espresso (#0A0604) + Golden amber (#C5832B)

## Implemented Features (v1.0 - April 2025)

### Customer Features
- [x] Landing page with hero, marquee ribbon, categories, featured/best-sellers/new arrivals
- [x] Menu page with search, category filters, price range slider, sort options
- [x] Product cards with ratings, badges (Best Seller, New), add to cart
- [x] Shopping cart (localStorage) with quantity management
- [x] Coupon validation (WELCOME10, FLAT50, CAKE20, BAKE15)
- [x] Checkout flow with delivery address form
- [x] Mock payment modal (Razorpay-style)
- [x] Order success page with tracking link
- [x] Order tracking with 4-step progress timeline
- [x] User profile with order history
- [x] User authentication (register/login/logout)
- [x] About Us page with story, values, contact

### Admin Features
- [x] Admin dashboard with analytics (revenue, orders, customers, products)
- [x] 7-day revenue area chart + orders-by-status bar chart
- [x] Best sellers and recent orders lists
- [x] Inventory management (CRUD products, toggle availability, stock alerts)
- [x] Order management (view all, filter by status, update order status)
- [x] Staff management (add/edit/delete staff, salary tracking)
- [x] Role-based access control (customer vs admin)

### Data & Backend
- [x] 22 seeded products across 5 categories
- [x] Auto-seeded admin user on startup
- [x] Daily & monthly sales reports API
- [x] AI recommendations (Gemini Flash fallback to category-based)
- [x] Low stock alerts API

## Test Credentials
- **Admin**: admin@pvsbakers.com / admin123
- **Customer**: Register via /auth page

## Demo Coupons
- WELCOME10 → 10% off
- FLAT50 → ₹50 off (min ₹200)
- CAKE20 → 20% off (min ₹500)
- BAKE15 → 15% off (min ₹150)

## Prioritized Backlog

### P0 (Critical - Next Sprint)
- [ ] Real Razorpay payment integration (keys needed from user)
- [ ] Email/SMS notifications for order status changes
- [ ] Product detail modal/page with review submission
- [ ] AI recommendation display on product/menu pages

### P1 (High Priority)
- [ ] Google Maps live order tracking integration
- [ ] Wishlist/Favorites functionality
- [ ] PDF invoice generation
- [ ] Push notifications for order updates
- [ ] Admin report download (CSV/PDF)

### P2 (Nice to Have)
- [ ] Loyalty points system
- [ ] Referral discounts
- [ ] Multi-image product gallery
- [ ] Attendance tracking for staff
- [ ] Customer reviews moderation in admin
- [ ] Bulk inventory import

## API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| GET | /api/products | List products (filterable) |
| GET | /api/products/:id | Product detail + reviews |
| POST | /api/orders | Create order |
| GET | /api/orders/my | User order history |
| PATCH | /api/orders/:id/status | Update order status (admin) |
| GET | /api/admin/analytics | Dashboard stats |
| GET/POST | /api/admin/staff | Staff management |
| POST | /api/ai/recommendations | AI product suggestions |
