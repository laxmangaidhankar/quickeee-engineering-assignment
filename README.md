
A responsive, zero-backend fashion shopping demo for a quick-commerce experience. Browse a curated catalogue, add variants to a persistent bag, apply coupons, complete a simulated checkout, and confirm an order.

The application is implemented in React and lives in [`quickeee-react/`](quickeee-react/).

## Features

- 18 curated fashion products across tees, shirts, jeans, sneakers, jackets, and accessories
- Category filters and live search across product name, brand, and category
- Product variant selection for sizes and colors
- Persistent shopping bag with quantity controls and item removal
- Animated page transitions and toast notifications
- Flat and percentage coupons with minimum-order and maximum-discount rules
- Coupon code validation and coupon terms
- Address and delivery-slot selection
- Mock UPI, card, net-banking, and cash-on-delivery checkout
- Payment failure simulation and retry flow
- Animated order confirmation and delivery status
- Cart, coupon, address, slot, payment, and order state persisted in `localStorage`

<img width="1904" height="1052" alt="image" src="https://github.com/user-attachments/assets/93ce075f-bc50-4432-b137-d1ba8aa21b19" />
<img width="1905" height="949" alt="image" src="https://github.com/user-attachments/assets/2395ae44-34ca-4a28-865c-9ad7ec8076e5" />
<img width="1902" height="1046" alt="image" src="https://github.com/user-attachments/assets/a3652e55-dfe7-46c0-8928-31a1db4ef2e5" />
<img width="1918" height="1017" alt="image" src="https://github.com/user-attachments/assets/f2bcb2fe-fd71-4924-ac91-6cfad44da009" />


## Tech Stack

- React 18
- TypeScript
- Vite
- React Router
- Zustand with persistence
- Framer Motion
- Tailwind CSS
- Vitest

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Install and run

```bash
cd quickeee-react
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Build for production

```bash
npm run build
npm run preview
```

The production build is generated in `quickeee-react/dist/`.

### Run tests

```bash
npm test
```

Watch mode is also available:

```bash
npm run test:watch
```

## Application Flow

| Route | Purpose |
| --- | --- |
| `/listing` | Browse and search products |
| `/bag` | Review items, quantities, delivery fee, and coupon |
| `/coupons` | Browse or manually enter a coupon |
| `/checkout` | Choose address, delivery slot, and payment method |
| `/success` | View the confirmed order and delivery progress |

Unknown routes redirect to `/listing`.

## Demo Notes

This project is a front-end prototype. Checkout is simulated and does not process real payments or create real orders.

To test the failure state:

1. Add items to the bag and open `/checkout`.
2. Select **UPI**.
3. Enter a valid UPI ID containing `fail`, for example `fail@upi`.
4. Submit payment.
5. Use **Try Again** or switch payment methods to retry.

COD is disabled when the final order total exceeds ₹5,000.

## Pricing Rules

Pricing is centralized in `src/lib/pricing.ts`.

- Product discount: MRP minus selling price
- Delivery is free when the subtotal after coupon discount is at least ₹999
- Otherwise, delivery costs ₹49
- Flat coupons subtract a fixed amount up to `maxDiscount`
- Percentage coupons calculate a percentage discount up to `maxDiscount`
- The final total cannot be negative

## Project Structure

```text
quickeee-react/
├── public/
├── src/
│   ├── components/       # Shared UI components
│   ├── data/             # Product, coupon, address, and bank data
│   ├── lib/              # Pricing, formatting, validation, and tests
│   ├── screens/          # Listing, bag, coupons, checkout, and success
│   ├── store/            # Zustand store and localStorage persistence
│   ├── styles/           # Global Tailwind-based styles
│   ├── types/            # Shared TypeScript types
│   ├── App.tsx           # Routes and application shell
│   └── main.tsx          # React entry point
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── vercel.json
```

## Deployment

The included `vercel.json` rewrites all routes to `index.html`, allowing React Router routes to work on direct navigation and page refresh.
