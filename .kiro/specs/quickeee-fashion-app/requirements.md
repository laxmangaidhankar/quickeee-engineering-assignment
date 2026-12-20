# Requirements Document

## Introduction

Quickeee is a five-screen, zero-backend fashion quick-commerce shopping app rebuilt as a Vite + React + TypeScript single-page application. It replaces the existing vanilla-JS prototype in `quickeee-react/` and targets a Software Development Intern assignment submission. The app covers a full shopping flow — product listing, bag management, coupon application, checkout with payment, and order confirmation — with Apple-calibre editorial design, Framer Motion animation, Zustand global state, React Router v6 real paths, and Vitest-tested pricing logic. All prices are in Indian Rupees (en-IN locale). The app must deploy to Vercel without manual configuration.

---

## Glossary

- **App**: The Quickeee React + TypeScript SPA running in `quickeee-react/`.
- **ListingScreen**: The `/listing` route displaying the product catalogue.
- **BagScreen**: The `/bag` route displaying items added to the cart.
- **CouponsScreen**: The `/coupons` route for browsing and applying discount coupons.
- **CheckoutScreen**: The `/checkout` route for address, delivery slot, and payment selection.
- **SuccessScreen**: The `/success` route shown after a completed or failed payment attempt.
- **ProductCard**: A single tile on the ListingScreen representing one fashion product.
- **VariantSheet**: A bottom-sheet (mobile) or popover (desktop) for selecting size/colour variants.
- **Store**: The Zustand global state store managing cart, applied coupon, address, and order data.
- **PricingEngine**: The pure function module at `src/lib/pricing.ts` that computes all monetary values.
- **DeliveryPill**: The animated pulsing badge displaying estimated arrival time in minutes.
- **ToastContainer**: The component rendering transient notification toasts.
- **AddressModal**: The form modal for adding a new delivery address.
- **Header**: The persistent top navigation bar present on every screen.
- **Footer**: The persistent bottom bar showing "Made with ❤️ by Laxman Gaidhankar" on every screen.
- **AnimatedCheckmark**: The SVG animation displayed on the SuccessScreen for a successful order.

---

## Requirements

### Requirement 1 — Project Setup and Stack

**User Story:** As a developer evaluating the submission, I want the project to use the specified modern stack so that I can verify the technology choices meet the brief.

#### Acceptance Criteria

1. THE App SHALL be scaffolded with Vite and use React 18 with TypeScript as the primary language for all source files under `src/`.
2. THE App SHALL use Tailwind CSS v3 for utility-based styling, with a `tailwind.config.ts` that extends the default theme with the Quickeee brand tokens (at minimum: a primary accent colour, a neutral background, and a large editorial heading size).
3. THE App SHALL use Zustand (v4 or later) as the sole global state management library.
4. THE App SHALL use React Router v6 with `createBrowserRouter` and real URL paths (`/listing`, `/bag`, `/coupons`, `/checkout`, `/success`).
5. THE App SHALL use Framer Motion (v11 or later) for page transitions and interactive micro-animations.
6. THE App SHALL include Vitest as the test runner with at least one test file exercising `src/lib/pricing.ts`.
7. THE App SHALL include a `vercel.json` at the project root that rewrites all paths to `index.html` so React Router paths work on Vercel.
8. THE App SHALL include a `package.json` `scripts` block with `dev`, `build`, `preview`, and `test` entries.

---

### Requirement 2 — Product Data and Catalogue

**User Story:** As a shopper, I want to browse a rich fashion catalogue so that I can discover products across categories.

#### Acceptance Criteria

1. THE App SHALL provide a static data module at `src/data/products.ts` exporting an array of at least 18 fashion product objects.
2. THE App SHALL cover at least six product categories: Tees, Shirts, Jeans, Sneakers, Jackets, and Accessories.
3. WHEN a product object is defined, THE App SHALL include the fields: `id`, `name`, `brand`, `category`, `price` (selling price in paise or rupees), `mrp` (maximum retail price), `images` (array of Unsplash URLs), `variants` (array of size and/or colour options), `tags`, and `deliveryMinutes` (estimated delivery time as a number).
4. THE App SHALL use invented brand names (no real trademarks) for all products.
5. THE App SHALL include Unsplash image URLs (no API key required) for all product images, with at least one image per product.

---

### Requirement 3 — Pricing Engine

**User Story:** As a developer, I want all monetary calculations isolated in a pure function module so that the logic is testable and consistent across all screens.

#### Acceptance Criteria

1. THE PricingEngine SHALL export a function `calculateTotals` that accepts a cart items array and an optional coupon code string, and returns an object containing: `mrpTotal`, `productDiscount`, `couponDiscount`, `deliveryFee`, and `grandTotal`, all as numbers in rupees.
2. THE PricingEngine SHALL apply free delivery when `mrpTotal` is at or above ₹999, and charge ₹49 otherwise.
3. WHEN a valid flat-amount coupon code is applied, THE PricingEngine SHALL subtract the flat amount from the subtotal, capped so that `grandTotal` does not go below ₹1.
4. WHEN a valid percentage coupon code is applied, THE PricingEngine SHALL subtract the calculated percentage from the subtotal, capped at the coupon's maximum discount value.
5. WHEN an invalid or inapplicable coupon code is supplied, THE PricingEngine SHALL return zero for `couponDiscount`.
6. THE PricingEngine SHALL disable Cash on Delivery for orders where `grandTotal` is at or above ₹5,000, returning an `isCODAllowed` boolean field set to `false`.
7. THE App SHALL include Vitest tests in `src/lib/pricing.test.ts` that cover: free delivery threshold, flat coupon application, percentage coupon cap, invalid coupon, and COD disablement.

---

### Requirement 4 — Listing Screen

**User Story:** As a shopper, I want to browse and filter fashion products on a visually editorial listing page so that I can quickly find items I want.

#### Acceptance Criteria

1. WHEN the user navigates to `/listing`, THE ListingScreen SHALL render a hero editorial section with a large heading and at least one featured product displayed prominently.
2. THE ListingScreen SHALL render a horizontal category filter tab bar showing all six product categories plus an "All" tab.
3. WHEN a category tab is selected, THE ListingScreen SHALL display only the products belonging to that category, with a smooth transition.
4. THE ListingScreen SHALL render products in a mixed editorial layout: a full-width hero card for the first featured product, followed by a 2-column grid of 4:5 aspect-ratio ProductCard tiles.
5. WHEN the user types in the search input, THE ListingScreen SHALL filter the displayed products to those whose `name` or `brand` match the query within one render cycle.
6. THE ListingScreen SHALL render a DeliveryPill on each ProductCard showing the product's `deliveryMinutes` value with a pulsing CSS animation.
7. WHEN a product image fails to load, THE ProductCard SHALL display a styled placeholder with the product name and brand.
8. THE ListingScreen SHALL render the Header and Footer on every render.
9. WHEN the user taps or clicks "Add to Bag" on a ProductCard, THE VariantSheet SHALL open for that product.
10. THE ListingScreen SHALL support a sort control offering at minimum: Featured, Price Low→High, Price High→Low, and Discount %.

---

### Requirement 5 — Variant Sheet

**User Story:** As a shopper, I want to select a size and colour before adding a product to my bag so that the correct variant is added.

#### Acceptance Criteria

1. WHEN the VariantSheet is open on a viewport narrower than 768 px, THE VariantSheet SHALL render as a bottom sheet anchored to the bottom of the screen with a drag-to-dismiss handle.
2. WHEN the VariantSheet is open on a viewport 768 px or wider, THE VariantSheet SHALL render as a popover aligned to the triggering ProductCard.
3. THE VariantSheet SHALL display all available size options for the selected product as selectable pills.
4. WHEN a size variant is out of stock, THE VariantSheet SHALL render that pill in a visually disabled state and prevent selection.
5. WHEN the user confirms a variant and taps "Add to Bag", THE Store SHALL add the product with the selected variant to the cart and THE VariantSheet SHALL close.
6. WHEN the user taps "Add to Bag" without selecting a required variant, THE ToastContainer SHALL show an error toast and THE VariantSheet SHALL remain open.

---

### Requirement 6 — Bag Screen

**User Story:** As a shopper, I want to review and manage the items in my bag so that I can adjust my order before checkout.

#### Acceptance Criteria

1. WHEN the user navigates to `/bag` and the cart is empty, THE BagScreen SHALL display an empty-state illustration and a CTA button linking back to `/listing`.
2. WHEN the cart contains items, THE BagScreen SHALL render each item with its image, name, brand, selected variant, quantity stepper, and line total.
3. WHEN the user increments a quantity stepper, THE Store SHALL increase that item's quantity by one and THE BagScreen SHALL re-render the updated totals.
4. WHEN the user decrements a quantity stepper to zero, THE Store SHALL remove the item from the cart.
5. WHEN the user taps the remove icon, THE Store SHALL remove the item and THE ToastContainer SHALL show an undo toast visible for 4.5 seconds; WHEN the user taps Undo within that window, THE Store SHALL restore the removed item.
6. THE BagScreen SHALL render a free-delivery progress bar showing the amount remaining to reach the ₹999 free-delivery threshold.
7. THE BagScreen SHALL render an order summary panel showing `mrpTotal`, `productDiscount`, `couponDiscount`, `deliveryFee`, and `grandTotal` sourced from the PricingEngine.
8. THE BagScreen SHALL render a "Apply Coupon" CTA that navigates the user to `/coupons`.
9. THE BagScreen SHALL render the Header and Footer on every render.

---

### Requirement 7 — Coupons Screen

**User Story:** As a shopper, I want to browse and apply discount coupons so that I can reduce my order total.

#### Acceptance Criteria

1. WHEN the user navigates to `/coupons`, THE CouponsScreen SHALL render at least six coupon cards split into "Available" and "Unavailable" sections based on whether the current cart total meets each coupon's minimum order value.
2. WHEN a coupon is unavailable, THE CouponsScreen SHALL display the exact rupee amount the user needs to add to unlock it.
3. THE CouponsScreen SHALL mark the coupon with the highest savings for the current cart as "Best Offer".
4. WHEN the user taps "Apply" on an available coupon, THE Store SHALL record that coupon code and THE CouponsScreen SHALL navigate back to `/bag`.
5. THE CouponsScreen SHALL render a manual promo code input field; WHEN the user submits a valid code, THE Store SHALL apply it; WHEN the code is invalid, THE ToastContainer SHALL show an error toast.
6. WHEN a coupon card's terms are expanded, THE CouponsScreen SHALL reveal the full terms and conditions text.
7. THE CouponsScreen SHALL render the Header and Footer on every render.

---

### Requirement 8 — Checkout Screen

**User Story:** As a shopper, I want to enter my delivery address, choose a slot, and select a payment method so that I can place my order.

#### Acceptance Criteria

1. WHEN the user navigates to `/checkout`, THE CheckoutScreen SHALL display the saved delivery addresses from the Store and allow the user to select one.
2. WHEN the user taps "Add New Address", THE AddressModal SHALL open with a form collecting: full name, mobile number (10-digit validation), address line 1, address line 2, city, pincode (6-digit validation), and address type (Home/Work/Other).
3. WHEN the AddressModal form is submitted with any invalid field, THE AddressModal SHALL display inline error messages per field and prevent submission.
4. WHEN the AddressModal form is submitted with all valid fields, THE Store SHALL save the new address, THE AddressModal SHALL close, and the new address SHALL be pre-selected.
5. THE CheckoutScreen SHALL render a delivery slot picker with at least four time-slot options.
6. THE CheckoutScreen SHALL render four payment method tabs: UPI, Card, NetBanking, and COD.
7. WHILE the UPI payment tab is active, THE CheckoutScreen SHALL display UPI app quick-pick buttons and a UPI ID input with format validation (must match `\S+@\S+`).
8. WHILE the Card payment tab is active, THE CheckoutScreen SHALL display a card number input with 4-digit grouping, an expiry input, a CVV input, and auto-detect the card network (Visa/Mastercard/RuPay) from the first digit.
9. WHILE the NetBanking payment tab is active, THE CheckoutScreen SHALL display popular bank quick-picks and a full bank dropdown.
10. WHILE the COD payment tab is active AND `isCODAllowed` is `false`, THE CheckoutScreen SHALL display the COD option in a disabled state with an explanatory message.
11. THE CheckoutScreen SHALL render a sticky order summary sidebar (desktop) or bottom bar (mobile) showing the PricingEngine `grandTotal`.
12. WHEN the user taps "Place Order", THE CheckoutScreen SHALL enter a processing state that prevents a second tap and displays a loading indicator.
13. WHEN the UPI ID equals `fail@upi`, THE CheckoutScreen SHALL simulate a payment failure and navigate to `/success` with a failure status in route state.
14. WHEN payment processing completes successfully, THE CheckoutScreen SHALL navigate to `/success` with order details in route state.
15. THE CheckoutScreen SHALL render the Header and Footer on every render.

---

### Requirement 9 — Success Screen

**User Story:** As a shopper, I want clear confirmation of my order outcome so that I know whether payment succeeded or failed and what to do next.

#### Acceptance Criteria

1. WHEN the user reaches `/success` with a successful payment status, THE SuccessScreen SHALL render the AnimatedCheckmark SVG animation playing once on mount.
2. THE SuccessScreen SHALL display the Order ID, amount paid formatted with `Intl.NumberFormat` using `en-IN` locale and `INR` currency, payment method, timestamp, selected delivery slot, and an itemised order summary.
3. WHEN the user taps "Download Receipt", THE SuccessScreen SHALL generate and trigger download of a plain-text `.txt` receipt containing all order details.
4. WHEN the user reaches `/success` with a failed payment status, THE SuccessScreen SHALL render a failure state with the failure reason and a "Retry Payment" button.
5. WHEN the user taps "Retry Payment", THE SuccessScreen SHALL navigate back to `/checkout`.
6. WHEN the user taps "Continue Shopping", THE SuccessScreen SHALL navigate to `/listing`.
7. THE SuccessScreen SHALL render the Footer on every render.

---

### Requirement 10 — Design System and Motion

**User Story:** As a user, I want a visually premium, calm, and fashion-native shopping experience so that the app feels credible and delightful.

#### Acceptance Criteria

1. THE App SHALL use a typographic scale with at least one editorial heading size of 48 px or larger on desktop viewports.
2. THE App SHALL use ample whitespace, following a minimum 24 px content padding on mobile and 48 px on desktop.
3. WHEN navigating between routes, THE App SHALL play a Framer Motion page-transition animation (fade or slide) lasting no more than 350 ms.
4. THE DeliveryPill SHALL animate with a continuous CSS pulse on the green dot indicator.
5. THE App SHALL be fully responsive, rendering usably at viewport widths from 375 px to 1440 px.
6. THE App SHALL format all displayed monetary values using `Intl.NumberFormat` with locale `en-IN` and currency `INR`.
7. THE Footer SHALL render the text "Made with ❤️ by Laxman Gaidhankar" on every screen.
8. THE Header SHALL display the Quickeee brand name, a bag icon with a live item count badge, and a navigation link to `/listing`.

---

### Requirement 11 — Documentation

**User Story:** As an evaluator, I want clear documentation so that I can understand technical decisions and run the project.

#### Acceptance Criteria

1. THE App SHALL include a `README.md` at `quickeee-react/` root with sections covering: project overview, tech stack, setup instructions (`npm install` + `npm run dev`), test instructions (`npm run test`), screen-by-screen feature summary, and Vercel deployment instructions.
2. THE App SHALL include a `THOUGHT_PROCESS.md` at `quickeee-react/` root documenting: architectural decisions (stack choices, state design, routing), design rationale (layout system, typography, motion), trade-offs made, and known limitations.
