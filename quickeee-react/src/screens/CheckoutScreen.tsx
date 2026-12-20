import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition } from '@/components/PageTransition'
import { PriceSummary } from '@/components/PriceSummary'
import { Footer } from '@/components/Footer'
import { useStore } from '@/store/useStore'
import { computePricing } from '@/lib/pricing'
import { formatINR } from '@/lib/money'
import { validateUPI } from '@/lib/validators'
import { DELIVERY_SLOTS, POPULAR_BANKS, ALL_BANKS } from '@/data/coupons'
import type { PaymentMethod } from '@/types'

type PayStep = 'details' | 'paying' | 'failed'

export function CheckoutScreen() {
  const navigate = useNavigate()
  const cart = useStore((s) => s.cart)
  const appliedCoupon = useStore((s) => s.appliedCoupon)
  const addresses = useStore((s) => s.addresses)
  const selectedAddressId = useStore((s) => s.selectedAddressId)
  const setSelectedAddress = useStore((s) => s.setSelectedAddress)
  const selectedSlotId = useStore((s) => s.selectedSlotId)
  const setSelectedSlot = useStore((s) => s.setSelectedSlot)
  const paymentMethod = useStore((s) => s.paymentMethod) as PaymentMethod
  const setPaymentMethod = useStore((s) => s.setPaymentMethod)
  const setOrderRef = useStore((s) => s.setOrderRef)
  const setLastOrderTotal = useStore((s) => s.setLastOrderTotal)
  const clearCart = useStore((s) => s.clearCart)
  const addToast = useStore((s) => s.addToast)

  const [payStep, setPayStep] = useState<PayStep>('details')
  const [upiId, setUpiId] = useState('')
  const [upiError, setUpiError] = useState('')
  const [selectedBank, setSelectedBank] = useState('')
  const [failureTriggered, setFailureTriggered] = useState(false)

  const pricing = computePricing(cart, appliedCoupon)
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0]

  if (cart.length === 0) {
    return (
      <PageTransition>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col items-center justify-center gap-6 text-center">
          <div className="text-6xl">🛍️</div>
          <div>
            <h2 className="text-xl font-semibold text-ink">Nothing to check out</h2>
            <p className="text-slate text-sm mt-2">Your bag is empty.</p>
          </div>
          <Link to="/listing" className="px-6 py-3 bg-ink text-bone rounded-2xl text-sm font-semibold hover:bg-ink/90 transition-colors">
            Go Shopping
          </Link>
        </div>
        <Footer />
      </PageTransition>
    )
  }

  async function handlePay() {
    if (paymentMethod === 'upi' && !validateUPI(upiId)) {
      setUpiError('Enter a valid UPI ID (e.g. name@upi)')
      return
    }
    if (paymentMethod === 'netbanking' && !selectedBank) {
      addToast('Please select your bank.', 'error')
      return
    }

    setUpiError('')
    setPayStep('paying')

    // Mock payment: fail once if triggered by special UPI, else succeed
    await new Promise((r) => setTimeout(r, 2000))

    const shouldFail = paymentMethod === 'upi' && upiId.includes('fail') && !failureTriggered

    if (shouldFail) {
      setFailureTriggered(true)
      setPayStep('failed')
      return
    }

    // Success
    const ref = `QK${Date.now().toString(36).toUpperCase()}`
    setOrderRef(ref)
    setLastOrderTotal(pricing.total)
    clearCart()
    navigate('/success')
  }

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink">Checkout</h1>
          <p className="text-sm text-slate mt-1">{cart.reduce((a, i) => a + i.quantity, 0)} items · {formatINR(pricing.total)}</p>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <div className="space-y-6">
            {/* Delivery Address */}
            <Section title="Delivery Address">
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedAddressId === addr.id
                        ? 'border-ink bg-ink/[0.03]'
                        : 'border-sand hover:border-ink/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddress(addr.id)}
                      className="mt-1 accent-ink flex-shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-ink uppercase bg-mist px-2 py-0.5 rounded-lg">
                          {addr.label}
                        </span>
                        <span className="text-sm font-semibold text-ink">{addr.name}</span>
                      </div>
                      <p className="text-sm text-slate mt-1">{addr.line1}, {addr.city} — {addr.pincode}</p>
                      <p className="text-xs text-slate mt-0.5">📞 {addr.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            </Section>

            {/* Delivery Slot */}
            <Section title="Delivery Slot">
              <div className="space-y-2">
                {DELIVERY_SLOTS.map((slot) => (
                  <label
                    key={slot.id}
                    className={`flex gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedSlotId === slot.id
                        ? 'border-ink bg-ink/[0.03]'
                        : 'border-sand hover:border-ink/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="slot"
                      value={slot.id}
                      checked={selectedSlotId === slot.id}
                      onChange={() => setSelectedSlot(slot.id)}
                      className="mt-1 accent-ink flex-shrink-0"
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">{slot.title}</p>
                      <p className="text-xs text-slate">{slot.subtitle}</p>
                    </div>
                  </label>
                ))}
              </div>
            </Section>

            {/* Payment */}
            <Section title="Payment Method">
              {/* Method tabs */}
              <div className="grid grid-cols-4 gap-2 mb-5">
                {(['upi', 'card', 'netbanking', 'cod'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setPaymentMethod(m); setUpiError('') }}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold text-center transition-all border-2 ${
                      paymentMethod === m
                        ? 'border-ink bg-ink text-bone'
                        : 'border-sand text-slate hover:border-ink/30'
                    }`}
                  >
                    {m === 'upi' ? '📱 UPI' : m === 'card' ? '💳 Card' : m === 'netbanking' ? '🏦 Net' : '💵 COD'}
                  </button>
                ))}
              </div>

              {/* UPI */}
              {paymentMethod === 'upi' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => { setUpiId(e.target.value); setUpiError('') }}
                    placeholder="yourname@upi"
                    className={`w-full px-4 py-3 rounded-2xl border text-sm bg-white focus:outline-none focus:ring-2 transition-all font-mono ${
                      upiError ? 'border-ember focus:ring-ember/20' : 'border-sand focus:ring-ink/10 focus:border-ink/30'
                    }`}
                  />
                  {upiError && <p className="text-xs text-ember">{upiError}</p>}
                  <p className="text-xs text-slate">
                    Use <span className="font-mono bg-mist px-1 rounded">fail</span> in UPI ID to test payment failure.
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                      <button
                        key={app}
                        onClick={() => setUpiId(`${app.toLowerCase()}@okaxis`)}
                        className="px-3 py-1.5 bg-mist border border-sand rounded-xl text-xs font-medium hover:border-ink/30 transition-colors"
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Card */}
              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full px-4 py-3 rounded-2xl border border-sand text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/30 font-mono transition-all"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="MM / YY"
                      className="px-4 py-3 rounded-2xl border border-sand text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/30 font-mono transition-all"
                    />
                    <input
                      type="text"
                      placeholder="CVV"
                      maxLength={4}
                      className="px-4 py-3 rounded-2xl border border-sand text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/30 font-mono transition-all"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Cardholder Name"
                    className="w-full px-4 py-3 rounded-2xl border border-sand text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/30 transition-all"
                  />
                </div>
              )}

              {/* Net Banking */}
              {paymentMethod === 'netbanking' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank.id}
                        onClick={() => setSelectedBank(bank.id)}
                        className={`p-3 rounded-xl text-sm font-medium text-left border-2 transition-all ${
                          selectedBank === bank.id
                            ? 'border-ink bg-ink/[0.03]'
                            : 'border-sand hover:border-ink/30'
                        }`}
                      >
                        🏦 {bank.name}
                      </button>
                    ))}
                  </div>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-sand text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ink/10 transition-all"
                  >
                    <option value="">Other banks…</option>
                    {ALL_BANKS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
              )}

              {/* COD */}
              {paymentMethod === 'cod' && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                  <p className="text-sm font-semibold text-amber-800">Cash on Delivery</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Keep exact change ready. COD available for orders under ₹5,000.
                  </p>
                  {pricing.total > 5000 && (
                    <p className="text-xs text-ember mt-2 font-medium">
                      ⚠️ COD not available for orders above ₹5,000. Please choose another method.
                    </p>
                  )}
                </div>
              )}
            </Section>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            <PriceSummary pricing={pricing} couponCode={appliedCoupon?.code} />

            {/* Order summary */}
            <div className="bg-white rounded-3xl p-4 border border-sand/60">
              <h3 className="text-xs font-semibold text-slate uppercase tracking-wider mb-3">Order Items</h3>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={`${item.product.id}-${item.variant.id}`} className="flex gap-3 items-center">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-10 h-12 object-cover rounded-lg bg-mist flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{item.product.name}</p>
                      <p className="text-xs text-slate">{item.variant.label} · ×{item.quantity}</p>
                    </div>
                    <span className="text-xs font-bold text-ink flex-shrink-0">
                      {formatINR(item.variant.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery info */}
            {selectedAddress && (
              <div className="bg-white rounded-3xl p-4 border border-sand/60 text-sm">
                <p className="text-xs font-semibold text-slate uppercase tracking-wider mb-2">Delivering to</p>
                <p className="font-semibold text-ink">{selectedAddress.name}</p>
                <p className="text-slate text-xs mt-0.5">{selectedAddress.line1}, {selectedAddress.city}</p>
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handlePay}
              disabled={payStep === 'paying' || (paymentMethod === 'cod' && pricing.total > 5000)}
              className="w-full py-4 bg-ink text-bone text-sm font-bold rounded-2xl hover:bg-ink/90 disabled:opacity-50 transition-all shadow-lg"
            >
              {payStep === 'paying' ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-bone/40 border-t-bone rounded-full animate-spin" />
                  Processing…
                </span>
              ) : (
                `Pay ${formatINR(pricing.total)}`
              )}
            </motion.button>

            {/* Payment failure */}
            <AnimatePresence>
              {payStep === 'failed' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-4 bg-ember/10 border border-ember/30 rounded-2xl"
                >
                  <p className="text-sm font-semibold text-ember">Payment Failed</p>
                  <p className="text-xs text-ember/80 mt-1">
                    Your UPI ID couldn't be verified. Please retry or use another method.
                  </p>
                  <button
                    onClick={() => { setPayStep('details'); setFailureTriggered(false) }}
                    className="mt-3 text-xs font-semibold text-ink underline hover:no-underline"
                  >
                    Try Again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-xs text-slate text-center">
              🔒 Payments are encrypted and secure
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </PageTransition>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-3xl p-5 border border-sand/60">
      <h2 className="text-sm font-semibold text-ink mb-4">{title}</h2>
      {children}
    </div>
  )
}
