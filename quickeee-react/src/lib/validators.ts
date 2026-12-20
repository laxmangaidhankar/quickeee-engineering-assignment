import type { Coupon } from '@/types'

export type CouponValidationResult =
  | { valid: true; coupon: Coupon }
  | { valid: false; reason: string }

/**
 * Validate a coupon code against available coupons and current cart subtotal.
 */
export function validateCoupon(
  code: string,
  coupons: Coupon[],
  subtotal: number
): CouponValidationResult {
  const trimmed = code.trim().toUpperCase()
  if (!trimmed) return { valid: false, reason: 'Please enter a coupon code.' }

  const coupon = coupons.find((c) => c.code.toUpperCase() === trimmed)
  if (!coupon) return { valid: false, reason: `"${trimmed}" is not a valid coupon code.` }
  if (coupon.expired) return { valid: false, reason: 'This coupon has expired.' }
  if (subtotal < coupon.minOrder) {
    return {
      valid: false,
      reason: `Minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')} required for this coupon.`,
    }
  }

  return { valid: true, coupon }
}

/**
 * Validate an Indian mobile number (10 digits, starts with 6–9).
 */
export function validatePhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.trim())
}

/**
 * Validate a 6-digit Indian PIN code.
 */
export function validatePincode(pin: string): boolean {
  return /^\d{6}$/.test(pin.trim())
}

/**
 * Validate a UPI ID in the format handle@bank.
 */
export function validateUPI(upi: string): boolean {
  return /^[\w.\-+]+@[\w]+$/.test(upi.trim())
}
