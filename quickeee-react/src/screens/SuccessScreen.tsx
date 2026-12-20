import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageTransition } from '@/components/PageTransition'
import { Footer } from '@/components/Footer'
import { useStore } from '@/store/useStore'
import { formatINR } from '@/lib/money'

export function SuccessScreen() {
  const orderRef = useStore((s) => s.orderRef)
  const lastOrderTotal = useStore((s) => s.lastOrderTotal)
  const confettiRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Simple confetti burst using CSS animation
    const container = confettiRef.current
    if (!container) return
    const colors = ['#c8392b', '#0a0a0a', '#5a7a5c', '#e8e3dc', '#f0ebe5']
    for (let i = 0; i < 36; i++) {
      const dot = document.createElement('div')
      const color = colors[i % colors.length]
      const size = 6 + Math.random() * 8
      dot.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        left: ${Math.random() * 100}%;
        top: 0;
        animation: confetti-fall ${1.2 + Math.random() * 1.5}s ease-out ${Math.random() * 0.5}s forwards;
        opacity: 0;
        transform: rotate(${Math.random() * 360}deg);
      `
      container.appendChild(dot)
    }
    return () => { if (container) container.innerHTML = '' }
  }, [])

  const steps = [
    { icon: '✓', label: 'Order Placed', done: true },
    { icon: '📦', label: 'Packed & Ready', done: true },
    { icon: '🛵', label: 'On the Way', done: false },
    { icon: '🏠', label: 'Delivered', done: false },
  ]

  return (
    <PageTransition>
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(300px) rotate(720deg); opacity: 0; }
        }
      `}</style>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 text-center">
        {/* Confetti container */}
        <div
          ref={confettiRef}
          className="fixed top-20 left-1/2 -translate-x-1/2 w-64 h-1 pointer-events-none z-50"
        />

        {/* Animated checkmark */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
          className="inline-flex items-center justify-center w-28 h-28 bg-green-50 border-4 border-green-200 rounded-full mb-8"
        >
          <svg
            viewBox="0 0 60 60"
            className="w-14 h-14"
            fill="none"
            stroke="#16a34a"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path
              d="M12 30 L24 42 L48 18"
              strokeDasharray="60"
              strokeDashoffset={60}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
            />
          </svg>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-tight mb-3">
            Order Confirmed!
          </h1>
          <p className="text-slate text-base">
            Your drip is on its way. 🛵
          </p>
        </motion.div>

        {/* Order details */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.4 }}
          className="mt-8 bg-white rounded-3xl border border-sand p-6 text-left shadow-card"
        >
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-xs text-slate uppercase tracking-wider font-semibold">Order Ref</p>
              <p className="font-mono text-lg font-bold text-ink mt-0.5">#{orderRef ?? 'QK001'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate uppercase tracking-wider font-semibold">Total Paid</p>
              <p className="text-lg font-bold text-ink mt-0.5">{formatINR(lastOrderTotal)}</p>
            </div>
          </div>

          {/* Delivery ETA */}
          <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 mb-5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              <span className="text-sm font-semibold text-green-700">Arriving in ~22 minutes</span>
            </div>
            <p className="text-xs text-green-600 mt-1 ml-4">Your rider has been assigned</p>
          </div>

          {/* Stepper */}
          <div className="flex items-center justify-between">
            {steps.map((step, i) => (
              <div key={step.label} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                    step.done
                      ? 'bg-ink border-ink text-bone'
                      : 'bg-mist border-sand text-slate'
                  }`}
                >
                  {step.done ? '✓' : step.icon}
                </div>
                <p className={`text-[10px] font-medium text-center leading-tight ${
                  step.done ? 'text-ink' : 'text-slate'
                }`}>
                  {step.label}
                </p>
                {i < steps.length - 1 && (
                  <div className="absolute" /> // connector handled by flex
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* What's next */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          className="mt-6 bg-white rounded-3xl border border-sand p-5 text-left shadow-card"
        >
          <h3 className="text-sm font-semibold text-ink mb-3">What happens next?</h3>
          <ul className="space-y-2.5">
            {[
              'Your items are being packed by our warehouse team.',
              'A rider will pick up your order within 5 minutes.',
              "You'll get an SMS when the rider is at your door.",
            ].map((text, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-slate">
                <span className="text-green-500 flex-shrink-0 font-bold">{i + 1}.</span>
                {text}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="flex flex-col sm:flex-row gap-3 mt-8"
        >
          <Link
            to="/listing"
            className="flex-1 py-4 bg-ink text-bone text-sm font-bold rounded-2xl hover:bg-ink/90 transition-colors text-center"
          >
            Shop More
          </Link>
          <Link
            to="/bag"
            className="flex-1 py-4 bg-white text-ink text-sm font-semibold rounded-2xl border border-sand hover:border-ink/30 transition-colors text-center"
          >
            View Bag
          </Link>
        </motion.div>
      </div>
      <Footer />
    </PageTransition>
  )
}
