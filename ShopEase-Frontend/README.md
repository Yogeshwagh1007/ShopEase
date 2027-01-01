# ShopEase Complete UI (React + Vite)

Blue + White e-commerce UI demo with separate components, customer pages, authentication screens, admin pages, state context and mock data.

## Run in VS Code PowerShell
1. Extract the ZIP.
2. Open the `ShopEase-Complete-UI` folder (the folder containing `package.json`).
3. Run:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## Pages
- Customer: Home, Product Listing, Product Detail, Wishlist, Cart, Checkout, Payment, Orders, Tracking, Profile, Addresses, Reviews, Coupons, Notifications, Support, Returns
- Auth: Login, Signup
- Admin: Dashboard, Add/Edit Products, Manage Orders, Manage Users, Inventory, Sales Reports, Category Management

Use the navigation menu to access every page.

## Important
- This is a frontend-only prototype. It does NOT include Spring Boot microservices, MySQL, real JWT auth, actual payment processing, persistent storage, or production access controls.
- Admin pages are publicly accessible in this demo. Protect them with authorization when connecting the backend.
- Products use emoji placeholders rather than licensed product photos.
- Data is stored in React state and resets on browser refresh. Login, orders, refunds, inventory and support requests are simulated.
- Sample coupon: `WELCOME10` (10% demo discount).

## Project structure
- `src/components`: shared layout and product card
- `src/pages/customer`: shop and account flows
- `src/pages/auth`: login/signup
- `src/pages/admin`: admin screens
- `src/context`: shared in-memory state
- `src/services`: mock data, later replace with API calls
