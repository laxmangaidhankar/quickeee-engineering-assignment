# Quickeee. — 5-Screen Quick-Commerce Shopping Flow

A responsive, zero-backend 5-screen shopping experience built in **Vanilla JavaScript, HTML5, and CSS3**, inspired by high-contrast quick-commerce dashboards (Deep Navy `#0D223D` + Electric Lime `#A8F000`).

## Screens Implemented
1. **01 · Product Listing (`js/screens/listing.js`)**:
   - 16 curated grocery & pantry products with brand, name, image (with SVG fallbacks), MRP struck through, discount %, and inline variant/pack-size pills.
   - Live search, category tabs, price range filter, sorting (Featured, Price Low→High, Price High→Low, Discount %), wishlist toggle, skeleton loader, and empty state.
2. **02 · Bag (`js/screens/bag.js`)**:
   - Quantity steppers, inline variant switching (merges duplicate variants cleanly), remove with 4.5s **Undo** toast, and Save for Later.
   - Free delivery progress bar (free above ₹999, otherwise ₹49), complete MRP/discount/coupon/delivery breakdown, and empty bag state.
3. **03 · Coupons (`js/screens/coupons.js`)**:
   - 6 coupons (flat & percentage with caps) split into **Available** and **Unavailable** with exact unlock reasons (e.g. `Add ₹240 more to unlock`).
   - Best Offer highlight, manual promo code validation, expandable Terms & Conditions, and one-click copy.
4. **04 · Checkout & Payment (`js/screens/checkout.js`)**:
   - Saved address selector + validated Add New Address modal, delivery slot picker, and sticky order summary.
   - **UPI** (app quick-picks + format validation, plus `fail@upi` mock failure trigger), **Card** (saved masked cards + 4-digit grouped input, expiry, CVV, Visa/Mastercard/RuPay detection), **NetBanking** (popular quick-picks + bank dropdown), and **COD** (automatically disabled for orders ≥ ₹5,000).
   - Processing state with double-tap prevention.
5. **05 · Payment Success & Retry (`js/screens/success.js`)**:
   - Animated confirmation with Order ID, amount paid, payment method, timestamp, delivery slot, items summary, downloadable `.txt` receipt, and a mock failure/retry path.

## Project Structure
```text
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── data.js          # Mock catalogue, coupons, addresses, banks
    ├── utils.js         # INR formatting, totals engine, validators
    ├── state.js         # Central store + localStorage persistence
    ├── components.js    # Header, stepper, product card, modals
    ├── app.js           # Hash router & bootstrap
    └── screens/
        ├── listing.js
        ├── bag.js
        ├── coupons.js
        ├── checkout.js
        └── success.js
```

## Setup & Run
No build step or dependencies required:
- **Option 1**: Open `index.html` directly in any modern browser.
- **Option 2**: Serve locally with any static server (e.g. `npx serve .` or VS Code Live Server) and open `http://localhost:3000`.

## Key Decisions & Trade-offs
- **Zero-build Vanilla JS**: Uses classic `<script defer>` modules instead of ES module imports so the app works reliably both over `http://` (Vercel/Netlify) and `file://` without CORS issues.
- **Single Source of Truth for Totals**: `QUICKEEE_UTILS.calculateTotals()` computes MRP, product discount, coupon eligibility/discount, delivery fee, and COD eligibility in one place so all 5 screens stay in sync.
- **With more time**: Would add unit tests for `calculateTotals` and validators, plus a React/TypeScript migration if scaling to a larger multi-team codebase.
