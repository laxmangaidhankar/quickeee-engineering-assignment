export interface Variant {
  id: string
  label: string
  price: number
  mrp: number
  size?: string
  color?: string
}

export interface Review {
  author: string
  rating: number
  date: string
  text: string
}

export interface Product {
  id: string
  brand: string
  name: string
  category: CategoryId
  rating: number
  reviewCount: number
  description: string
  highlights: string[]
  reviews: Review[]
  image: string
  hoverImage?: string
  variants: Variant[]
  deliveryMin: number
  badge?: string
}

export type CategoryId =
  | 'all'
  | 'tees'
  | 'shirts'
  | 'jeans'
  | 'sneakers'
  | 'jackets'
  | 'accessories'

export interface Category {
  id: CategoryId
  label: string
  icon: string
}

export interface CartItem {
  product: Product
  variant: Variant
  quantity: number
}

export type CouponType = 'flat' | 'percent'

export interface Coupon {
  code: string
  title: string
  description: string
  type: CouponType
  value: number
  maxDiscount: number
  minOrder: number
  expiry: string
  expired?: boolean
  terms: string[]
}

export interface Address {
  id: string
  label: string
  name: string
  phone: string
  line1: string
  city: string
  pincode: string
}

export interface DeliverySlot {
  id: string
  title: string
  subtitle: string
}

export interface SavedCard {
  id: string
  brand: string
  last4: string
  expiry: string
  holder: string
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  message: string
  type: ToastType
}

export interface PricingResult {
  subtotal: number
  mrpTotal: number
  productDiscount: number
  couponDiscount: number
  deliveryFee: number
  total: number
}
