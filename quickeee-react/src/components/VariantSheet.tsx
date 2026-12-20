import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Product, Variant } from '@/types'
import { formatINR } from '@/lib/money'
import { discountPercent } from '@/lib/pricing'
import { useStore } from '@/store/useStore'
import { DeliveryPill } from './DeliveryPill'

interface VariantSheetProps {
  product: Product | null
  onClose: () => void
}

export function VariantSheet({ product, onClose }: VariantSheetProps) {
  const addToCart = useStore((s) => s.addToCart)
  const addToast = useStore((s) => s.addToast)
  const [selected, setSelected] = useState<Variant | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (product) {
      setSelected(product.variants[0])
      setAdded(false)
    }
  }, [product])

  // Lock scroll when open
  useEffect(() => {
    if (product) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [product])

  function handleAdd() {
    if (!product || !selected) return
    addToCart(product, selected)
    addToast(`${product.brand} ${product.name} added to bag!`, 'success')
    setAdded(true)
    setTimeout(onClose, 800)
  }

  if (!product) return null

  const discount = selected ? discountPercent(selected.price, selected.mrp) : 0
  const isDesktop = window.matchMedia('(min-width: 768px)').matches

  return (
    <AnimatePresence>
      {product && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40"
          />

          {/* Sheet — bottom on mobile, popover on desktop */}
          <motion.div
            key="sheet"
            initial={isDesktop
              ? { opacity: 0, scale: 0.95, y: -10 }
              : { y: '100%' }
            }
            animate={isDesktop
              ? { opacity: 1, scale: 1, y: 0 }
              : { y: 0 }
            }
            exit={isDesktop
              ? { opacity: 0, scale: 0.95, y: -10 }
              : { y: '100%' }
            }
            transition={{ type: 'spring', stiffness: 400, damping: 38 }}
            className={`fixed z-50 glass-sheet
              ${isDesktop
                ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg rounded-3xl shadow-2xl'
                : 'bottom-0 left-0 right-0 rounded-t-3xl shadow-sheet max-h-[90vh] overflow-y-auto'
              }`}
          >
            {/* Handle bar (mobile) */}
            {!isDesktop && (
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-black/20 rounded-full" />
              </div>
            )}

            <div className="p-6">
              {/* Close btn (desktop) */}
              {isDesktop && (
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/5 hover:bg-black/10 transition-colors"
                  aria-label="Close"
                >
                  ×
                </button>
              )}

              {/* Product info */}
              <div className="flex gap-4 mb-6">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-24 h-28 object-cover rounded-2xl bg-mist flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate font-medium uppercase tracking-wider">{product.brand}</p>
                  <h3 className="text-base font-semibold text-ink mt-0.5 leading-snug">{product.name}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-amber-400 text-xs">★</span>
                    <span className="text-xs font-medium">{product.rating}</span>
                    <span className="text-xs text-slate">({product.reviewCount})</span>
                  </div>
                  <DeliveryPill minutes={product.deliveryMin} className="mt-2" />
                </div>
              </div>

              {/* Price */}
              {selected && (
                <div className="flex items-baseline gap-2 mb-5">
                  <span className="text-2xl font-bold text-ink">{formatINR(selected.price)}</span>
                  {selected.mrp > selected.price && (
                    <>
                      <span className="text-sm text-slate line-through">{formatINR(selected.mrp)}</span>
                      <span className="text-xs font-semibold text-ember">{discount}% off</span>
                    </>
                  )}
                </div>
              )}

              {/* Variants */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate uppercase tracking-wider mb-3">
                  {product.variants[0].size ? 'Select Size' : 'Select Variant'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelected(v)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                        selected?.id === v.id
                          ? 'border-ink bg-ink text-bone'
                          : 'border-sand bg-white text-ink hover:border-ink/40'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2 mb-6">
                {product.highlights.map((h) => (
                  <span
                    key={h}
                    className="px-3 py-1 bg-mist rounded-full text-xs text-slate font-medium"
                  >
                    {h}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <motion.button
                onClick={handleAdd}
                whileTap={{ scale: 0.97 }}
                disabled={added}
                className={`w-full py-4 rounded-2xl text-sm font-bold tracking-wide transition-all ${
                  added
                    ? 'bg-green-500 text-white'
                    : 'bg-ink text-bone hover:bg-ink/90'
                }`}
              >
                {added ? '✓ Added to Bag' : 'Add to Bag'}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
