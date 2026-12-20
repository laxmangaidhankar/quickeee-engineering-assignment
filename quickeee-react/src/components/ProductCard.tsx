import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Product, Variant } from '@/types'
import { formatINR } from '@/lib/money'
import { discountPercent } from '@/lib/pricing'
import { DeliveryPill } from './DeliveryPill'

interface ProductCardProps {
  product: Product
  onSelectVariant: (product: Product, variant: Variant) => void
}

export function ProductCard({ product, onSelectVariant }: ProductCardProps) {
  const [hovered, setHovered] = useState(false)
  const defaultVariant = product.variants[0]
  const discount = discountPercent(defaultVariant.price, defaultVariant.mrp)

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group bg-white rounded-4xl shadow-card hover:shadow-card-hover transition-shadow duration-300 overflow-hidden cursor-pointer flex flex-col"
      onClick={() => onSelectVariant(product, defaultVariant)}
      role="button"
      tabIndex={0}
      aria-label={`${product.brand} ${product.name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelectVariant(product, defaultVariant)
      }}
    >
      {/* Image */}
      <div className="card-image-wrap relative bg-mist">
        <motion.img
          src={hovered && product.hoverImage ? product.hoverImage : product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          animate={{ scale: hovered ? 1.04 : 1 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          loading="lazy"
        />

        {/* Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-ink text-bone text-[10px] font-bold tracking-widest uppercase rounded-full">
            {product.badge}
          </span>
        )}

        {/* Discount badge */}
        {discount > 0 && (
          <span className="absolute top-3 right-3 px-2 py-0.5 bg-ember text-white text-[10px] font-bold rounded-full">
            -{discount}%
          </span>
        )}

        {/* Quick-add overlay on hover */}
        <motion.div
          initial={false}
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 8 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-3 left-3 right-3"
          onClick={(e) => { e.stopPropagation(); onSelectVariant(product, defaultVariant) }}
        >
          <button className="w-full py-2.5 bg-ink text-bone text-sm font-semibold rounded-2xl hover:bg-ink/90 transition-colors">
            Select Size
          </button>
        </motion.div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <DeliveryPill minutes={product.deliveryMin} />

        <div>
          <p className="text-xs text-slate font-medium uppercase tracking-wider">{product.brand}</p>
          <h3 className="text-sm font-semibold text-ink leading-snug mt-0.5 line-clamp-2">
            {product.name}
          </h3>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1">
          <span className="text-amber-400 text-xs">★</span>
          <span className="text-xs font-medium text-ink">{product.rating}</span>
          <span className="text-xs text-slate">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-auto">
          <span className="text-base font-bold text-ink">{formatINR(defaultVariant.price)}</span>
          {defaultVariant.mrp > defaultVariant.price && (
            <span className="text-xs text-slate line-through">{formatINR(defaultVariant.mrp)}</span>
          )}
        </div>
      </div>
    </motion.article>
  )
}
