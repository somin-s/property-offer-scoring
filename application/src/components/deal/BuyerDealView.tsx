import ShieldCountdown from './ShieldCountdown'
import ConditionsTracker from './ConditionsTracker'
import StakeholderThread from './StakeholderThread'
import type { Deal } from '@/lib/utils/types'

interface BuyerDealViewProps {
  deal: Deal
  onDealUpdated: (deal: Deal) => void
}

export default function BuyerDealView({ deal, onDealUpdated }: BuyerDealViewProps) {
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  const pendingCount = deal.conditions.filter((c) => c.status === 'pending').length
  const satisfiedCount = deal.conditions.filter((c) => c.status === 'satisfied').length

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      {/* Left — shield + summary */}
      <div className="flex flex-col gap-4">
        <ShieldCountdown deal={deal} />

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Deal summary</h3>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Agreed price</dt>
              <dd className="font-semibold text-foreground">{fmtPrice(deal.agreedPrice)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Conditions</dt>
              <dd className="font-medium text-foreground">
                {satisfiedCount}/{deal.conditions.length} cleared
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd className={
                deal.status === 'active' ? 'font-medium text-emerald-600' :
                deal.status === 'exchanged' ? 'font-medium text-primary' :
                'font-medium text-destructive'
              }>
                {deal.status.charAt(0).toUpperCase() + deal.status.slice(1)}
              </dd>
            </div>
          </dl>
        </div>

        {pendingCount > 0 && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700">
            <span className="font-semibold">{pendingCount} condition{pendingCount !== 1 ? 's' : ''} pending.</span>{' '}
            Work with your conveyancer to clear them before deadlines.
          </div>
        )}
      </div>

      {/* Right — conditions + thread */}
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Your conditions</h3>
          <ConditionsTracker deal={deal} canUpdate={false} onUpdate={onDealUpdated} />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Deal assistant</h3>
          <div className="rounded-xl border border-border bg-card p-4">
            <StakeholderThread deal={deal} viewerRole="buyer" />
          </div>
        </div>
      </div>
    </div>
  )
}
