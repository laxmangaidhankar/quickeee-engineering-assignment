import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { PageTransition } from '@/components/PageTransition'
import { ProductCard } from '@/components/ProductCard'
import { VariantSheet } from '@/components/VariantSheet'
import { Footer } from '@/components/Footer'
import { PRODUCTS, CATEGORIES } from '@/data/products'
import type { Product, Variant, CategoryId } from '@/types'

export function ListingScreen() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all')
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = useMemo(() => {
    let list = PRODUCTS
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.includes(q)
      )
    }
    return list
  }, [activeCategory, searchQuery])

  function handleSelectVariant(product: Product, _variant: Variant) {
    setSheetProduct(product)
  }

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-10"
        >
          <p className="text-xs font-semibold text-ember uppercase tracking-[0.2em] mb-2">
            Mumbai Fashion • Express Delivery
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.1] text-balance">
            Dress well,
            <br />
            <em className="italic">arrive fast.</em>
          </h1>
          <p className="mt-4 text-base text-slate max-w-lg text-pretty">
            18 curated fashion picks from the city's best indie brands — delivered to your door in under 35 minutes.
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative mb-6 max-w-md"
        >
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate w-4 h-4"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="search"
            placeholder="Search tees, shoes, brands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-sand rounded-2xl text-sm placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink/30 transition-all"
          />
        </motion.div>

        {/* Category pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-8"
          role="tablist"
          aria-label="Product categories"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              role="tab"
              aria-selected={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                activeCategory === cat.id
                  ? 'bg-ink text-bone border-ink'
                  : 'bg-white text-slate border-sand hover:border-ink/30 hover:text-ink'
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* Results count */}
        {searchQuery && (
          <p className="text-sm text-slate mb-4">
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{searchQuery}"
          </p>
        )}

        {/* Product grid */}
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-lg font-semibold text-ink">Nothing found</p>
            <p className="text-sm text-slate mt-2">Try a different category or search term.</p>
            <button
              onClick={() => { setSearchQuery(''); setActiveCategory('all') }}
              className="mt-6 px-5 py-2 bg-ink text-bone rounded-2xl text-sm font-medium hover:bg-ink/90 transition-colors"
            >
              Clear filters
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {filtered.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04, ease: [0.4, 0, 0.2, 1] }}
              >
                <ProductCard
                  product={product}
                  onSelectVariant={handleSelectVariant}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />

      <VariantSheet
        product={sheetProduct}
        onClose={() => setSheetProduct(null)}
      />
    </PageTransition>
  )
}
