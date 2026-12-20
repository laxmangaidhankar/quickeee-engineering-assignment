import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition } from '@/components/PageTransition'
import { Footer } from '@/components/Footer'
import { COUPONS } from '@/data/coupons'
import { useStore } from '@/store/useStore'
import { validateCoupon } from '@/lib/validators'
import { computePricing } from '@/lib/pricing'
import { formatINR } from '@/lib/money'

export function CouponsScreen() {
  const navigate = useNavigate()
  const cart = useStore((s) => s.cart)
  const appliedCoupon = useStore((s) => s.appliedCoupon)
  const setAppliedCoupon = useStore((s) => s.setAppliedCoupon)
  const addToast = useStore((s) => s.addToast)

  const [inputCode, setInputCode] = useState('')
  const [inputError, setInputError] = useState('')

  const { subtotal } = computePricing(cart, null)

  function applyCode(code: string) {
    const result = validateCoupon(code, COUPONS, subtotal)
    if (result.valid) {
      setAppliedCoupon(result.coupon)
      addToast(`${result.coupon.code} applied — ${result.coupon.title}!`, 'success')
      setInputError('')
      setInputCode('')
      navigate('/bag')
    } else {
      setInputError(result.reason)
    }
  }

  function handleInputApply() {
    setInputError('')
    applyCode(inputCode)
  }

  function removeCoupon() {
    setAppliedCoupon(null)
    addToast('Coupon removed', 'info')
  }

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-ink mb-2">Coupons & Offers</h1>
        <p className="text-sm text-slate mb-8">
          {subtotal > 0
            ? `Bag subtotal: ${formatINR(subtotal)}`
            : 'Add items to your bag to apply coupons.'}
        </p>

        {/* Manual input */}
        <div className="mb-8">
          <label className="block text-xs font-semibold text-slate uppercase tracking-wider mb-2">
            Enter Coupon Code
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => { setInputCode(e.target.value.toUpperCase()); setInputError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleInputApply()}
              placeholder="e.g. STYLE200"
              className={`flex-1 px-4 py-3 rounded-2xl border text-sm font-mono bg-white focus:outline-none focus:ring-2 transition-all ${
                inputError
                  ? 'border-ember focus:ring-ember/20'
                  : 'border-sand focus:ring-ink/10 focus:border-ink/30'
              }`}
            />
            <button
              onClick={handleInputApply}
              disabled={!inputCode.trim()}
              className="px-5 py-3 bg-ink text-bone rounded-2xl text-sm font-semibold disabled:opacity-40 hover:bg-ink/90 transition-colors"
            >
              Apply
            </button>
          </div>
          <AnimatePresence>
            {inputError && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-2 text-xs text-ember font-medium"
              >
                {inputError}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Applied coupon */}
        {appliedCoupon && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-green-50 border border-green-200 rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">
                  ✅
                </div>
                <div>
                  <p className="text-sm font-bold text-green-700">{appliedCoupon.code} — Applied</p>
                  <p className="text-xs text-green-600">{appliedCoupon.title}</p>
                </div>
              </div>
              <button
                onClick={removeCoupon}
                className="text-xs font-medium text-ember hover:underline"
              >
                Remove
              </button>
            </div>
          </motion.div>
        )}

        {/* Coupon list */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate uppercase tracking-wider">Available Coupons</h2>
          {COUPONS.map((coupon) => {
            const isApplied = appliedCoupon?.code === coupon.code
            const isExpired = coupon.expired
            const meetsMinOrder = subtotal >= coupon.minOrder
            const canApply = !isExpired && meetsMinOrder

            return (
              <motion.div
                key={coupon.code}
                layout
                className={`bg-white rounded-3xl border p-5 ${
                  isExpired
                    ? 'opacity-50 border-sand/60'
                    : isApplied
                    ? 'border-green-300 bg-green-50/50'
                    : 'border-sand'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {/* Code */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-sm font-bold bg-mist px-2.5 py-0.5 rounded-lg border border-sand text-ink">
                        {coupon.code}
                      </span>
                      {isExpired && (
                        <span className="text-xs font-medium text-ember bg-ember/10 px-2 py-0.5 rounded-full">
                          Expired
                        </span>
                      )}
                      {isApplied && (
                        <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                          Applied ✓
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-ink">{coupon.title}</p>
                    <p className="text-xs text-slate mt-0.5">{coupon.description}</p>

                    <div className="flex flex-wrap gap-3 mt-3">
                      <span className="text-xs text-slate">
                        Min. ₹{coupon.minOrder.toLocaleString('en-IN')}
                      </span>
                      <span className="text-slate text-xs">·</span>
                      <span className="text-xs text-slate">Expires {coupon.expiry}</span>
                    </div>

                    {!meetsMinOrder && !isExpired && subtotal > 0 && (
                      <p className="text-xs text-amber-600 mt-2 font-medium">
                        Add {formatINR(coupon.minOrder - subtotal)} more to unlock
                      </p>
                    )}
                  </div>

                  {/* Action */}
                  {!isExpired && (
                    <div>
                      {isApplied ? (
                        <button
                          onClick={removeCoupon}
                          className="text-xs font-medium text-ember hover:underline whitespace-nowrap"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          onClick={() => canApply ? applyCode(coupon.code) : undefined}
                          disabled={!canApply}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                            canApply
                              ? 'bg-ink text-bone hover:bg-ink/90'
                              : 'bg-sand text-slate cursor-not-allowed'
                          }`}
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Terms */}
                <details className="mt-3">
                  <summary className="text-xs text-slate cursor-pointer hover:text-ink transition-colors">
                    Terms & Conditions
                  </summary>
                  <ul className="mt-2 space-y-1">
                    {coupon.terms.map((t, i) => (
                      <li key={i} className="text-xs text-slate flex gap-1.5">
                        <span>•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </motion.div>
            )
          })}
        </div>
      </div>
      <Footer />
    </PageTransition>
  )
}
