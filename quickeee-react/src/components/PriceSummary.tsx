import type { PricingResult } from '@/types'
import { formatINR } from '@/lib/money'

interface PriceSummaryProps {
  pricing: PricingResult
  couponCode?: string | null
  showTitle?: boolean
}

export function PriceSummary({ pricing, couponCode, showTitle = true }: PriceSummaryProps) {
  const { subtotal, productDiscount, couponDiscount, deliveryFee, total } = pricing

  return (
    <div className="bg-white rounded-3xl p-5 border border-sand/60">
      {showTitle && (
        <h3 className="text-sm font-semibold text-ink mb-4">Price Details</h3>
      )}

      <div className="space-y-3 text-sm">
        <Row label="Bag Total (MRP)" value={formatINR(pricing.mrpTotal)} />

        {productDiscount > 0 && (
          <Row label="Product Discount" value={`-${formatINR(productDiscount)}`} valueClass="text-green-600" />
        )}

        <Row label="Subtotal" value={formatINR(subtotal)} />

        {couponDiscount > 0 && (
          <Row
            label={`Coupon (${couponCode ?? 'Applied'})`}
            value={`-${formatINR(couponDiscount)}`}
            valueClass="text-green-600"
          />
        )}

        <Row
          label="Delivery"
          value={deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
          valueClass={deliveryFee === 0 ? 'text-green-600 font-semibold' : ''}
        />

        <div className="border-t border-sand pt-3">
          <Row
            label="Total"
            value={formatINR(total)}
            labelClass="font-bold text-base"
            valueClass="font-bold text-base"
          />
        </div>

        {productDiscount + couponDiscount > 0 && (
          <p className="text-xs text-green-600 font-medium bg-green-50 rounded-xl px-3 py-2">
            🎉 You save {formatINR(productDiscount + couponDiscount)} on this order
          </p>
        )}
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  labelClass = '',
  valueClass = '',
}: {
  label: string
  value: string
  labelClass?: string
  valueClass?: string
}) {
  return (
    <div className="flex justify-between">
      <span className={`text-slate ${labelClass}`}>{label}</span>
      <span className={`text-ink ${valueClass}`}>{value}</span>
    </div>
  )
}
