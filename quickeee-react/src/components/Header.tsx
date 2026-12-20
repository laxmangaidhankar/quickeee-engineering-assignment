import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store/useStore'

export function Header() {
  const location = useLocation()
  const cart = useStore((s) => s.cart)
  const totalItems = cart.reduce((acc, i) => acc + i.quantity, 0)

  const isListing = location.pathname === '/listing' || location.pathname === '/'

  return (
    <header className="sticky top-0 z-50 glass-header border-b border-black/5 shadow-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/listing" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-ink rounded-lg flex items-center justify-center">
              <span className="text-bone text-sm font-bold tracking-tight">Q</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-ink">
              Quickeee
            </span>
          </Link>

          {/* Nav links — desktop */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLink to="/listing" active={isListing}>Shop</NavLink>
            <NavLink to="/bag" active={location.pathname === '/bag'}>Bag</NavLink>
            <NavLink to="/coupons" active={location.pathname === '/coupons'}>Offers</NavLink>
          </nav>

          {/* Bag icon */}
          <Link
            to="/bag"
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-black/5 transition-colors"
            aria-label={`Shopping bag, ${totalItems} items`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>

            <AnimatePresence mode="popLayout">
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-ember text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1"
                >
                  {totalItems > 99 ? '99+' : totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>
      </div>
    </header>
  )
}

function NavLink({ to, active, children }: { to: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors relative pb-0.5 ${
        active ? 'text-ink' : 'text-slate hover:text-ink'
      }`}
    >
      {children}
      {active && (
        <motion.div
          layoutId="nav-underline"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-ink rounded-full"
        />
      )}
    </Link>
  )
}
