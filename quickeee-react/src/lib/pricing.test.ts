import { describe, it, expect } from 'vitest'
import { computePricing, discountPercent } from './pricing'
import type { CartItem, Coupon, Product, Variant } from '@/types'

// ── Helpers ─────────────────────────────────────────────────────────────────

function makeVariant(price: number, mrp: number): Variant {
  return { id: 'v1', label: 'M', price, mrp }
}

function makeItem(price: number, mrp: number, qty = 1): CartItem {
  const variant = makeVariant(price, mrp)
  const product = { id: 'p1', variants: [variant] } as unknown as Product
  return { product, variant, quantity: qty }
}

const flatCoupon: Coupon = {
  code: 'FLAT200',
  title: 'Flat ₹200 Off',
  description: '',
  type: 'flat',
  value: 200,
  maxDiscount: 200,
  minOrder: 999,
  expiry: '31 Dec 2099',
  terms: [],
}

const percentCoupon: Coupon = {
  code: 'PCT15',
  title: '15% Off',
  description: '',
  type: 'percent',
  value: 15,
  maxDiscount: 500,
  minOrder: 1999,
  expiry: '31 Dec 2099',
  terms: [],
}

const expiredCoupon: Coupon = {
  ...flatCoupon,
  code: 'EXPIRED',
  expired: true,
}

// ── computePricing ────────────────────────────────────────────────────────

describe('computePricing', () => {
  it('returns zero values for an empty cart', () => {
    const result = computePricing([], null)
    expect(result.subtotal).toBe(0)
    expect(result.mrpTotal).toBe(0)
    expect(result.productDiscount).toBe(0)
    expect(result.couponDiscount).toBe(0)
    expect(result.deliveryFee).toBe(49)  // below threshold
    expect(result.total).toBe(49)
  })

  it('calculates subtotal and mrpTotal correctly for a single item', () => {
    const result = computePricing([makeItem(1299, 1699)], null)
    expect(result.subtotal).toBe(1299)
    expect(result.mrpTotal).toBe(1699)
    expect(result.productDiscount).toBe(400)
  })

  it('multiplies by quantity', () => {
    const result = computePricing([makeItem(1000, 1500, 3)], null)
    expect(result.subtotal).toBe(3000)
    expect(result.mrpTotal).toBe(4500)
    expect(result.productDiscount).toBe(1500)
  })

  it('sums multiple items correctly', () => {
    const result = computePricing([makeItem(500, 700), makeItem(800, 1000, 2)], null)
    expect(result.subtotal).toBe(2100)   // 500 + 800*2
    expect(result.mrpTotal).toBe(2700)   // 700 + 1000*2
  })

  it('charges delivery fee below ₹999 threshold', () => {
    const result = computePricing([makeItem(500, 700)], null)
    expect(result.deliveryFee).toBe(49)
  })

  it('waives delivery fee at exactly ₹999', () => {
    const result = computePricing([makeItem(999, 1200)], null)
    expect(result.deliveryFee).toBe(0)
  })

  it('waives delivery fee above ₹999', () => {
    const result = computePricing([makeItem(1500, 2000)], null)
    expect(result.deliveryFee).toBe(0)
  })

  it('applies flat coupon correctly', () => {
    const result = computePricing([makeItem(1500, 2000)], flatCoupon)
    expect(result.couponDiscount).toBe(200)
    expect(result.total).toBe(1500 - 200 + 0) // delivery waived
  })

  it('does not apply flat coupon below minOrder', () => {
    const result = computePricing([makeItem(500, 700)], flatCoupon)
    expect(result.couponDiscount).toBe(0)
  })

  it('caps flat coupon at maxDiscount', () => {
    const bigFlatCoupon: Coupon = { ...flatCoupon, value: 999, maxDiscount: 200 }
    const result = computePricing([makeItem(1500, 2000)], bigFlatCoupon)
    expect(result.couponDiscount).toBe(200)
  })

  it('applies percent coupon correctly', () => {
    const result = computePricing([makeItem(2000, 2500)], percentCoupon)
    expect(result.couponDiscount).toBe(300) // 15% of 2000 = 300 < maxDiscount 500
  })

  it('caps percent coupon at maxDiscount', () => {
    const result = computePricing([makeItem(10000, 12000)], percentCoupon)
    expect(result.couponDiscount).toBe(500) // 15% of 10000 = 1500, capped at 500
  })

  it('does not apply percent coupon below minOrder', () => {
    const result = computePricing([makeItem(1000, 1500)], percentCoupon)
    expect(result.couponDiscount).toBe(0) // 1000 < 1999 minOrder
  })

  it('does not apply expired coupon', () => {
    const result = computePricing([makeItem(2000, 2500)], expiredCoupon)
    expect(result.couponDiscount).toBe(0)
  })

  it('total is never negative', () => {
    // Hypothetical oversized coupon shouldn't produce a negative total
    const hugeCoupon: Coupon = { ...flatCoupon, value: 99999, maxDiscount: 99999, minOrder: 0 }
    const result = computePricing([makeItem(100, 200)], hugeCoupon)
    expect(result.total).toBeGreaterThanOrEqual(0)
  })

  it('delivery fee is recalculated after coupon brings total below threshold', () => {
    // subtotal = 1200, coupon = 300, net = 900 < 999 → delivery charged
    const coupon: Coupon = { ...flatCoupon, value: 300, maxDiscount: 300, minOrder: 999 }
    const result = computePricing([makeItem(1200, 1500)], coupon)
    expect(result.deliveryFee).toBe(49)
    expect(result.total).toBe(1200 - 300 + 49)
  })
})

// ── discountPercent ───────────────────────────────────────────────────────

describe('discountPercent', () => {
  it('returns correct percentage', () => {
    expect(discountPercent(1299, 1699)).toBe(24)
  })

  it('returns 0 when price equals mrp', () => {
    expect(discountPercent(1000, 1000)).toBe(0)
  })

  it('returns 0 when price exceeds mrp', () => {
    expect(discountPercent(1200, 1000)).toBe(0)
  })

  it('returns 0 when mrp is zero', () => {
    expect(discountPercent(500, 0)).toBe(0)
  })

  it('returns 100 when price is zero', () => {
    expect(discountPercent(0, 1000)).toBe(100)
  })

  it('rounds to nearest integer', () => {
    expect(discountPercent(999, 1500)).toBe(33)
  })
})
