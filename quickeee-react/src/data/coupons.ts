import type { Coupon } from '@/types'

export const COUPONS: Coupon[] = [
  {
    code: 'STYLE200',
    title: 'Flat ₹200 Off',
    description: 'Instant ₹200 off on your first fashion order.',
    type: 'flat',
    value: 200,
    maxDiscount: 200,
    minOrder: 999,
    expiry: '31 Dec 2026',
    terms: [
      'Valid once per order on bag value of ₹999 or more.',
      'Cannot be combined with other promo codes.',
    ],
  },
  {
    code: 'TREND15',
    title: '15% Off up to ₹500',
    description: 'Save 15% on tees, shirts, and denim.',
    type: 'percent',
    value: 15,
    maxDiscount: 500,
    minOrder: 1999,
    expiry: '31 Dec 2026',
    terms: [
      '15% instant discount capped at ₹500.',
      'Minimum bag subtotal of ₹1,999 required.',
    ],
  },
  {
    code: 'DRIP500',
    title: 'Flat ₹500 Off',
    description: 'Big cart reward — ₹500 off orders above ₹3,999.',
    type: 'flat',
    value: 500,
    maxDiscount: 500,
    minOrder: 3999,
    expiry: '15 Jan 2027',
    terms: [
      'Applicable on orders with subtotal ₹3,999 or above.',
      'Valid across all fashion categories.',
    ],
  },
  {
    code: 'FIT20',
    title: '20% Off up to ₹1,000',
    description: 'Stock your wardrobe — 20% off carts ₹5,000+.',
    type: 'percent',
    value: 20,
    maxDiscount: 1000,
    minOrder: 5000,
    expiry: '31 Jan 2027',
    terms: [
      'Maximum discount of ₹1,000 per order.',
      'Requires minimum bag subtotal of ₹5,000.',
    ],
  },
  {
    code: 'NEWLOOK',
    title: 'Flat ₹100 Off',
    description: 'No-fuss ₹100 off on small style picks.',
    type: 'flat',
    value: 100,
    maxDiscount: 100,
    minOrder: 599,
    expiry: '28 Dec 2026',
    terms: [
      'Valid on all fashion orders above ₹599.',
      'Applicable on UPI, Cards, NetBanking & COD.',
    ],
  },
  {
    code: 'OLDSEASON',
    title: 'Flat ₹300 Off (Expired)',
    description: 'End-of-season promo — kept for validation testing.',
    type: 'flat',
    value: 300,
    maxDiscount: 300,
    minOrder: 999,
    expiry: '01 Nov 2026',
    expired: true,
    terms: ['This promotional campaign has ended.'],
  },
]

export const DELIVERY_SLOTS = [
  { id: 'slot-exp', title: 'Express 18 mins', subtitle: 'Fastest rider nearby' },
  { id: 'slot-eve', title: 'Today, 6–8 PM', subtitle: 'Guaranteed evening window' },
  { id: 'slot-morn', title: 'Tomorrow, 8–10 AM', subtitle: 'Morning fresh drop' },
]

export const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Laxman Gaidhankar',
    phone: '9876543210',
    line1: '402, Palm Grove Residency, 100 Feet Rd',
    city: 'Mumbai',
    pincode: '400058',
  },
  {
    id: 'addr-2',
    label: 'Work',
    name: 'Laxman Gaidhankar',
    phone: '9876543210',
    line1: 'WeWork Chromium, Powai',
    city: 'Mumbai',
    pincode: '400076',
  },
]

export const SAVED_CARDS = [
  { id: 'sc-1', brand: 'Visa', last4: '4242', expiry: '08/28', holder: 'Laxman Gaidhankar' },
  { id: 'sc-2', brand: 'RuPay', last4: '8819', expiry: '11/27', holder: 'Laxman Gaidhankar' },
]

export const POPULAR_BANKS = [
  { id: 'HDFC', name: 'HDFC Bank' },
  { id: 'ICICI', name: 'ICICI Bank' },
  { id: 'SBI', name: 'State Bank of India' },
  { id: 'AXIS', name: 'Axis Bank' },
]

export const ALL_BANKS = [
  'HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank',
  'Kotak Mahindra Bank', 'Yes Bank', 'IndusInd Bank',
  'Punjab National Bank', 'Bank of Baroda', 'Canara Bank',
]
