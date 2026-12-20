import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition } from '@/components/PageTransition'
import { PriceSummary } from '@/components/PriceSummary'
import { Footer } from '@/components/Footer'
import { DeliveryPill } from '@/components/DeliveryPill'
import { useStore } from '@/store/useStore'
import { computePricing } from '@/lib/pricing'
import { formatINR } from '@/lib/money'

export function BagScreen() {
  const cart = useStore((s) => s.cart)
  const removeFromCart = useStore((s) => s.removeFromCart)
  const updateQuantity = useStore((s) => s.updateQuantity)
  const appliedCoupon = useStore((s) => s.appliedCoupon)
  const setAppliedCoupon = useStore((s) => s.setAppliedCoupon)
  const addToast = useStore((s) => s.addToast)

  const pricing = computePricing(cart, appliedCoupon)

  if (cart.length === 0) {
    return (
      <PageTransition>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
          <h1 className="text-3xl font-bold text-ink mb-8">Your Bag</h1>
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="text-7xl mb-6">🛍️</div>
            <h2 className="text-xl font-semibold text-ink">Your bag is empty</h2>
            <p className="text-slate mt-2 text-sm">Time to find something you love.</p>
            <Link
              to="/listing"
              className="mt-8 px-8 py-3.5 bg-ink text-bone rounded-2xl text-sm font-semibold hover:bg-ink/90 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        </div>
        <Footer />
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-ink mb-2">Your Bag</h1>
        <p className="text-sm text-slate mb-8">{cart.reduce((a, i) => a + i.quantity, 0)} item{cart.reduce((a, i) => a + i.quantity, 0) !== 1 ? 's' : ''}</p>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          {/* Cart items */}
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <motion.div
                  key={`${item.product.id}-${item.variant.id}`}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex gap-4 bg-white rounded-3xl p-4 shadow-card border border-sand/40"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-24 h-28 sm:w-28 sm:h-32 object-cover rounded-2xl bg-mist flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="text-xs text-slate font-medium uppercase tracking-wider">
                          {item.product.brand}
                        </p>
                        <h3 className="text-sm font-semibold text-ink mt-0.5 leading-snug">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-slate mt-1">
                          {item.variant.label}
                          {item.variant.color && ` · ${item.variant.color}`}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          removeFromCart(item.product.id, item.variant.id)
                          addToast('Item removed from bag', 'info')
                        }}
                        className="p-1.5 rounded-xl hover:bg-black/5 transition-colors flex-shrink-0"
                        aria-label="Remove item"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4h6v2" />
                        </svg>
                      </button>
                    </div>

                    <DeliveryPill minutes={item.product.deliveryMin} className="mt-2" />

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity */}
                      <div className="flex items-center gap-1 bg-mist rounded-xl p-1">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.variant.id, -1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-white shadow-sm text-ink font-bold hover:bg-sand transition-colors"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-ink">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.variant.id, 1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-white shadow-sm text-ink font-bold hover:bg-sand transition-colors"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-bold text-ink">
                          {formatINR(item.variant.price * item.quantity)}
                        </span>
                        {item.quantity > 1 && (
                          <p className="text-xs text-slate">{formatINR(item.variant.price)} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Coupon banner */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-green-600">🏷️</span>
                  <div>
                    <p className="text-sm font-semibold text-green-700">{appliedCoupon.code} applied</p>
                    <p className="text-xs text-green-600">{appliedCoupon.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setAppliedCoupon(null); addToast('Coupon removed', 'info') }}
                  className="text-xs font-medium text-ember hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link
                to="/coupons"
                className="flex items-center justify-between bg-white border border-sand rounded-2xl px-4 py-3 hover:border-ink/20 transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <span>🏷️</span>
                  <p className="text-sm font-medium text-ink">Apply a coupon</p>
                </div>
                <svg
                  className="w-4 h-4 text-slate group-hover:text-ink transition-colors"
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            )}
          </div>

          {/* Summary + CTA */}
          <div className="space-y-4">
            <PriceSummary pricing={pricing} couponCode={appliedCoupon?.code} />

            <Link
              to="/checkout"
              className="block w-full py-4 bg-ink text-bone text-center text-sm font-bold rounded-2xl hover:bg-ink/90 transition-colors shadow-lg"
            >
              Proceed to Checkout → {formatINR(pricing.total)}
            </Link>

            <Link
              to="/listing"
              className="block w-full py-3 bg-transparent text-ink text-center text-sm font-medium rounded-2xl border border-sand hover:border-ink/30 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </PageTransition>
  )
}
