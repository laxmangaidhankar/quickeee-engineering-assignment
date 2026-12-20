import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Product, Variant, Coupon, Toast, ToastType, Address } from '@/types'
import { INITIAL_ADDRESSES } from '@/data/coupons'

interface StoreState {
  // Cart
  cart: CartItem[]
  addToCart: (product: Product, variant: Variant) => void
  removeFromCart: (productId: string, variantId: string) => void
  updateQuantity: (productId: string, variantId: string, delta: number) => void
  clearCart: () => void

  // Coupon
  appliedCoupon: Coupon | null
  setAppliedCoupon: (coupon: Coupon | null) => void

  // Addresses
  addresses: Address[]
  selectedAddressId: string
  setSelectedAddress: (id: string) => void
  addAddress: (addr: Address) => void

  // Delivery slot
  selectedSlotId: string
  setSelectedSlot: (id: string) => void

  // Payment
  paymentMethod: string
  setPaymentMethod: (method: string) => void

  // Order reference
  orderRef: string | null
  setOrderRef: (ref: string) => void

  // Toasts
  toasts: Toast[]
  addToast: (message: string, type?: ToastType) => void
  removeToast: (id: string) => void

  // Last order total (for success screen)
  lastOrderTotal: number
  setLastOrderTotal: (total: number) => void
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // ── Cart ───────────────────────────────────────────────────────────────
      cart: [],

      addToCart: (product, variant) => {
        const { cart } = get()
        const existing = cart.find(
          (i) => i.product.id === product.id && i.variant.id === variant.id
        )
        if (existing) {
          set({
            cart: cart.map((i) =>
              i.product.id === product.id && i.variant.id === variant.id
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          })
        } else {
          set({ cart: [...cart, { product, variant, quantity: 1 }] })
        }
      },

      removeFromCart: (productId, variantId) => {
        set({
          cart: get().cart.filter(
            (i) => !(i.product.id === productId && i.variant.id === variantId)
          ),
        })
      },

      updateQuantity: (productId, variantId, delta) => {
        const updated = get()
          .cart
          .map((i) => {
            if (i.product.id === productId && i.variant.id === variantId) {
              return { ...i, quantity: i.quantity + delta }
            }
            return i
          })
          .filter((i) => i.quantity > 0)
        set({ cart: updated })
      },

      clearCart: () => set({ cart: [], appliedCoupon: null }),

      // ── Coupon ─────────────────────────────────────────────────────────────
      appliedCoupon: null,
      setAppliedCoupon: (coupon) => set({ appliedCoupon: coupon }),

      // ── Addresses ──────────────────────────────────────────────────────────
      addresses: INITIAL_ADDRESSES,
      selectedAddressId: INITIAL_ADDRESSES[0].id,
      setSelectedAddress: (id) => set({ selectedAddressId: id }),
      addAddress: (addr) =>
        set({ addresses: [...get().addresses, addr], selectedAddressId: addr.id }),

      // ── Delivery slot ──────────────────────────────────────────────────────
      selectedSlotId: 'slot-exp',
      setSelectedSlot: (id) => set({ selectedSlotId: id }),

      // ── Payment ────────────────────────────────────────────────────────────
      paymentMethod: 'upi',
      setPaymentMethod: (method) => set({ paymentMethod: method }),

      // ── Order ──────────────────────────────────────────────────────────────
      orderRef: null,
      setOrderRef: (ref) => set({ orderRef: ref }),

      // ── Toasts ─────────────────────────────────────────────────────────────
      toasts: [],
      addToast: (message, type = 'info') => {
        const id = `toast-${Date.now()}-${Math.random()}`
        set({ toasts: [...get().toasts, { id, message, type }] })
        setTimeout(() => get().removeToast(id), 3500)
      },
      removeToast: (id) =>
        set({ toasts: get().toasts.filter((t) => t.id !== id) }),

      // ── Last order ─────────────────────────────────────────────────────────
      lastOrderTotal: 0,
      setLastOrderTotal: (total) => set({ lastOrderTotal: total }),
    }),
    {
      name: 'quickeee-store',
      partialize: (state) => ({
        cart: state.cart,
        appliedCoupon: state.appliedCoupon,
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        selectedSlotId: state.selectedSlotId,
        paymentMethod: state.paymentMethod,
        orderRef: state.orderRef,
        lastOrderTotal: state.lastOrderTotal,
      }),
    }
  )
)
