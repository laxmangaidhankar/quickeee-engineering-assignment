import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Header } from '@/components/Header'
import { ToastContainer } from '@/components/ToastContainer'
import { ListingScreen } from '@/screens/ListingScreen'
import { BagScreen } from '@/screens/BagScreen'
import { CouponsScreen } from '@/screens/CouponsScreen'
import { CheckoutScreen } from '@/screens/CheckoutScreen'
import { SuccessScreen } from '@/screens/SuccessScreen'

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/listing" replace />} />
        <Route path="/listing" element={<ListingScreen />} />
        <Route path="/bag" element={<BagScreen />} />
        <Route path="/coupons" element={<CouponsScreen />} />
        <Route path="/checkout" element={<CheckoutScreen />} />
        <Route path="/success" element={<SuccessScreen />} />
        <Route path="*" element={<Navigate to="/listing" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-dvh flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col">
          <AnimatedRoutes />
        </main>
        <ToastContainer />
      </div>
    </BrowserRouter>
  )
}
