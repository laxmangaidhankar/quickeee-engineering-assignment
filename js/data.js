/* =========================================================
   Quickeee. Mock Catalogue, Coupons, Addresses & Payment Data
   ========================================================= */

window.QUICKEEE_DATA = (() => {
  const CATEGORIES = [
    { id: "all", label: "All Items", icon: "⚡" },
    { id: "dairy", label: "Dairy & Bakery", icon: "🥛" },
    { id: "snacks", label: "Snacks & Munchies", icon: "🥨" },
    { id: "drinks", label: "Drinks & Brews", icon: "🥤" },
    { id: "pantry", label: "Pantry & Staples", icon: "🌾" },
    { id: "household", label: "Household & Care", icon: "🧴" },
  ];

  const PRODUCTS = [
    {
      id: "p-milk-01",
      brand: "Amul Gold",
      name: "Full Cream Farm Fresh Milk",
      category: "dairy",
      image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-500", label: "500 ml", price: 34, mrp: 38 },
        { id: "v-1l", label: "1 Litre", price: 66, mrp: 75 },
        { id: "v-2l", label: "2L Twin Pack", price: 128, mrp: 150 },
      ],
    },
    {
      id: "p-bread-02",
      brand: "The Baker's Dozen",
      name: "Artisanal Multigrain Sourdough Loaf",
      category: "dairy",
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-400g", label: "400 g", price: 149, mrp: 185 },
        { id: "v-800g", label: "800 g Family", price: 279, mrp: 360 },
      ],
    },
    {
      id: "p-butter-03",
      brand: "Epigamia",
      name: "Artisan Greek Yogurt — Blueberry",
      category: "dairy",
      image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-90g", label: "90 g Cup", price: 54, mrp: 65 },
        { id: "v-360g", label: "Pack of 4", price: 199, mrp: 260 },
      ],
    },
    {
      id: "p-chips-04",
      brand: "Lay's Gourmet",
      name: "Kettle Cooked Thai Sweet Chilli Chips",
      category: "snacks",
      image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-60g", label: "60 g", price: 45, mrp: 55 },
        { id: "v-160g", label: "160 g Party", price: 99, mrp: 140 },
        { id: "v-320g", label: "Combo ×2", price: 189, mrp: 280 },
      ],
    },
    {
      id: "p-nuts-05",
      brand: "Happilo",
      name: "Premium Californian Roasted Almonds",
      category: "snacks",
      image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-200g", label: "200 g", price: 249, mrp: 345 },
        { id: "v-500g", label: "500 g", price: 579, mrp: 825 },
        { id: "v-1kg", label: "1 kg Tub", price: 1099, mrp: 1650 },
      ],
    },
    {
      id: "p-choc-06",
      brand: "Paul & Mike",
      name: "70% Single-Origin Dark Chocolate Bar",
      category: "snacks",
      image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-sea", label: "Sea Salt 70g", price: 245, mrp: 299 },
        { id: "v-orange", label: "Valencia Orange", price: 259, mrp: 320 },
      ],
    },
    {
      id: "p-brew-07",
      brand: "Blue Tokai",
      name: "Attikan Estate Cold Brew Cans",
      category: "drinks",
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-250", label: "250 ml Can", price: 115, mrp: 140 },
        { id: "v-6pack", label: "6-Pack Case", price: 629, mrp: 840 },
      ],
    },
    {
      id: "p-juice-08",
      brand: "Raw Pressery",
      name: "Cold-Pressed Valencia Orange Juice",
      category: "drinks",
      image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-250", label: "250 ml", price: 89, mrp: 110 },
        { id: "v-1l", label: "1 Litre", price: 269, mrp: 350 },
      ],
    },
    {
      id: "p-matcha-09",
      brand: "Vahdam India",
      name: "Ceremonial Grade Japanese Matcha Tin",
      category: "drinks",
      image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-30g", label: "30 g Tin", price: 699, mrp: 999 },
        { id: "v-60g", label: "60 g Chef", price: 1299, mrp: 1899 },
      ],
    },
    {
      id: "p-oil-10",
      brand: "Borges",
      name: "Extra Virgin Cold-Pressed Olive Oil",
      category: "pantry",
      image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-500", label: "500 ml", price: 649, mrp: 920 },
        { id: "v-1l", label: "1 Litre", price: 1199, mrp: 1750 },
      ],
    },
    {
      id: "p-rice-11",
      brand: "India Gate",
      name: "Classic Aged Basmati Rice",
      category: "pantry",
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-1kg", label: "1 kg", price: 179, mrp: 225 },
        { id: "v-5kg", label: "5 kg Bag", price: 849, mrp: 1125 },
      ],
    },
    {
      id: "p-honey-12",
      brand: "Organic India",
      name: "Wild Forest Multiflora Raw Honey",
      category: "pantry",
      image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-250g", label: "250 g Jar", price: 235, mrp: 295 },
        { id: "v-500g", label: "500 g Jar", price: 429, mrp: 560 },
      ],
    },
    {
      id: "p-pasta-13",
      brand: "Barilla",
      name: "Durum Wheat Penne Rigate Pasta",
      category: "pantry",
      image: "https://images.unsplash.com/photo-1551462147-37885acc36f1?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-500g", label: "500 g", price: 249, mrp: 325 },
        { id: "v-1kg", label: "1 kg Twin", price: 469, mrp: 650 },
      ],
    },
    {
      id: "p-wash-14",
      brand: "Persil",
      name: "Deep Clean Liquid Laundry Detergent",
      category: "household",
      image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-1l", label: "1 Litre", price: 349, mrp: 450 },
        { id: "v-2l", label: "2.5 L Jug", price: 799, mrp: 1099 },
      ],
    },
    {
      id: "p-soap-15",
      brand: "Aesop-Style Co.",
      name: "Botanical Bergamot Hand Wash",
      category: "household",
      image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-300", label: "300 ml Pump", price: 449, mrp: 599 },
        { id: "v-500", label: "500 ml Refill", price: 679, mrp: 950 },
      ],
    },
    {
      id: "p-kit-16",
      brand: "Quickeee Box",
      name: "Ultimate Monthly Pantry Mega Hamper",
      category: "pantry",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
      variants: [
        { id: "v-std", label: "12-Item Box", price: 1899, mrp: 2699 },
        { id: "v-xl", label: "24-Item XL", price: 3499, mrp: 4999 },
      ],
    },
  ];

  const COUPONS = [
    {
      code: "QUICK100",
      title: "Flat ₹100 Off",
      description: "Instant ₹100 discount on everyday grocery runs.",
      type: "flat",
      value: 100,
      maxDiscount: 100,
      minOrder: 499,
      expiry: "31 Dec 2026",
      terms: [
        "Valid once per order on bag value (after product discounts) of ₹499 or more.",
        "Cannot be combined with other promo codes.",
      ],
    },
    {
      code: "FRESH15",
      title: "15% Off up to ₹300",
      description: "Save 15% on fresh dairy, snacks, and pantry picks.",
      type: "percent",
      value: 15,
      maxDiscount: 300,
      minOrder: 799,
      expiry: "31 Dec 2026",
      terms: [
        "15% instant discount capped at ₹300.",
        "Minimum bag subtotal of ₹799 required.",
      ],
    },
    {
      code: "LIME200",
      title: "Flat ₹200 Off",
      description: "Big cart bonus! Flat ₹200 off on orders above ₹1,299.",
      type: "flat",
      value: 200,
      maxDiscount: 200,
      minOrder: 1299,
      expiry: "15 Jan 2027",
      terms: [
        "Applicable on orders with subtotal ₹1,299 or above.",
        "Valid across all categories.",
      ],
    },
    {
      code: "MEGA20",
      title: "20% Off up to ₹500",
      description: "Stock up & save huge — 20% off on carts ₹1,999+.",
      type: "percent",
      value: 20,
      maxDiscount: 500,
      minOrder: 1999,
      expiry: "31 Jan 2027",
      terms: [
        "Maximum discount of ₹500 per order.",
        "Requires minimum bag subtotal of ₹1,999.",
      ],
    },
    {
      code: "WEEKEND50",
      title: "Flat ₹50 Off",
      description: "No-fuss ₹50 off on quick mini-baskets.",
      type: "flat",
      value: 50,
      maxDiscount: 50,
      minOrder: 249,
      expiry: "28 Dec 2026",
      terms: [
        "Valid on all orders above ₹249.",
        "Applicable on UPI, Cards, NetBanking & COD.",
      ],
    },
    {
      code: "OLDDEAL",
      title: "Flat ₹150 Off (Expired)",
      description: "Flash festival promo — kept for validation testing.",
      type: "flat",
      value: 150,
      maxDiscount: 150,
      minOrder: 500,
      expiry: "01 Nov 2026",
      expired: true,
      terms: ["This promotional campaign has ended."],
    },
  ];

  const INITIAL_ADDRESSES = [
    {
      id: "addr-1",
      label: "Home",
      name: "Aarav Sharma",
      phone: "9876543210",
      line1: "402, Palm Grove Residency, 100 Feet Rd",
      city: "Bengaluru",
      pincode: "560038",
    },
    {
      id: "addr-2",
      label: "Work",
      name: "Aarav Sharma",
      phone: "9876543210",
      line1: "WeWork Galaxy, 43 Residency Rd",
      city: "Bengaluru",
      pincode: "560025",
    },
  ];

  const DELIVERY_SLOTS = [
    { id: "slot-exp", title: "Express 18 mins", subtitle: "Fastest rider nearby" },
    { id: "slot-eve", title: "Today, 6–8 PM", subtitle: "Guaranteed evening window" },
    { id: "slot-morn", title: "Tomorrow, 8–10 AM", subtitle: "Morning fresh drop" },
  ];

  const SAVED_CARDS = [
    { id: "sc-1", brand: "Visa", last4: "4242", expiry: "08/28", holder: "Aarav Sharma" },
    { id: "sc-2", brand: "RuPay", last4: "8819", expiry: "11/27", holder: "Aarav Sharma" },
  ];

  const POPULAR_BANKS = [
    { id: "HDFC", name: "HDFC Bank" },
    { id: "ICICI", name: "ICICI Bank" },
    { id: "SBI", name: "State Bank of India" },
    { id: "AXIS", name: "Axis Bank" },
  ];

  const ALL_BANKS = [
    "HDFC Bank",
    "ICICI Bank",
    "State Bank of India",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "IndusInd Bank",
    "Yes Bank",
    "IDFC First Bank",
    "Punjab National Bank",
    "Bank of Baroda",
  ];

  return {
    CATEGORIES,
    PRODUCTS,
    COUPONS,
    INITIAL_ADDRESSES,
    DELIVERY_SLOTS,
    SAVED_CARDS,
    POPULAR_BANKS,
    ALL_BANKS,
  };
})();
