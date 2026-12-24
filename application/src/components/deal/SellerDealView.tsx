import ShieldCountdown from './ShieldCountdown'
import ConditionsTracker from './ConditionsTracker'
import StakeholderThread from './StakeholderThread'
import type { Deal } from '@/lib/utils/types'

interface SellerDealViewProps {
  deal: Deal
  onDealUpdated: (deal: Deal) => void
}

export default function SellerDealView({ deal, onDealUpdated }: SellerDealViewProps) {
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  const allClear = deal.conditions.every((c) => c.status === 'satisfied' || c.status === 'waived')

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      {/* Left — shield + summary */}
      <div className="flex flex-col gap-4">
        <ShieldCountdown deal={deal} />

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Deal summary</h3>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Accepted price</dt>
              <dd className="font-semibold text-foreground">{fmtPrice(deal.agreedPrice)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Buyer conditions</dt>
              <dd className={allClear ? 'font-medium text-emerald-600' : 'font-medium text-amber-600'}>
                {allClear ? 'All cleared' : `${deal.conditions.filter(c => c.status === 'pending').length} pending`}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd className={
                deal.status === 'active' ? 'font-medium text-foreground' :
                deal.status === 'exchanged' ? 'font-medium text-primary' :
                'font-medium text-destructive'
              }>
                {deal.status.charAt(0).toUpperCase() + deal.status.slice(1)}
              </dd>
            </div>
          </dl>
        </div>

        {allClear && deal.status === 'active' && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700">
            All conditions cleared — your conveyancer can prepare contracts for exchange.
          </div>
        )}
      </div>

      {/* Right — conditions (read-only) + thread */}
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Buyer conditions</h3>
          <p className="mb-3 text-xs text-muted-foreground">
            Conditions are managed by the buyer and their conveyancer.
          </p>
          <ConditionsTracker deal={deal} canUpdate={false} onUpdate={onDealUpdated} />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Deal thread</h3>
          <div className="rounded-xl border border-border bg-card p-4">
            <StakeholderThread deal={deal} viewerRole="seller" />
          </div>
        </div>
      </div>
    </div>
  )
}
