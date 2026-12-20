import type { CartItem, Coupon, PricingResult } from '@/types'

const DELIVERY_THRESHOLD = 999
const DELIVERY_FEE = 49

/**
 * Pure function that computes all pricing values for a cart.
 *
 * @param items     - Array of cart items (product + variant + quantity)
 * @param coupon    - Applied coupon, or null if none
 * @returns         - Full pricing breakdown
 */
export function computePricing(
  items: CartItem[],
  coupon: Coupon | null
): PricingResult {
  // Sum of selling prices × quantity
  const subtotal = items.reduce(
    (acc, item) => acc + item.variant.price * item.quantity,
    0
  )

  // Sum of MRP prices × quantity
  const mrpTotal = items.reduce(
    (acc, item) => acc + item.variant.mrp * item.quantity,
    0
  )

  // Product-level discount (MRP − selling price)
  const productDiscount = mrpTotal - subtotal

  // Coupon discount
  let couponDiscount = 0
  if (coupon && !coupon.expired && subtotal >= coupon.minOrder) {
    if (coupon.type === 'flat') {
      couponDiscount = Math.min(coupon.value, coupon.maxDiscount)
    } else {
      couponDiscount = Math.min(
        (subtotal * coupon.value) / 100,
        coupon.maxDiscount
      )
    }
  }

  // Free delivery above threshold
  const deliveryFee = subtotal - couponDiscount >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

  const total = Math.max(0, subtotal - couponDiscount + deliveryFee)

  return {
    subtotal,
    mrpTotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    total,
  }
}

/**
 * Compute discount percentage from MRP vs selling price.
 */
export function discountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}
