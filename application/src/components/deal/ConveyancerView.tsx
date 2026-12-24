import { useNow } from '@/lib/useNow'
import ShieldCountdown from './ShieldCountdown'
import ConditionsTracker from './ConditionsTracker'
import StakeholderThread from './StakeholderThread'
import type { Deal } from '@/lib/utils/types'

interface ConveyancerViewProps {
  deal: Deal
  onDealUpdated: (deal: Deal) => void
}

export default function ConveyancerView({ deal, onDealUpdated }: ConveyancerViewProps) {
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  const now = useNow()
  const pending = deal.conditions.filter((c) => c.status === 'pending')
  const urgent = pending.filter((c) => {
    const days = Math.ceil((new Date(c.deadlineDate).getTime() - now) / (1000 * 60 * 60 * 24))
    return days <= 3
  })

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      {/* Left — shield + action summary */}
      <div className="flex flex-col gap-4">
        <ShieldCountdown deal={deal} />

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">File summary</h3>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Sale price</dt>
              <dd className="font-semibold text-foreground">{fmtPrice(deal.agreedPrice)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Pending</dt>
              <dd className={pending.length > 0 ? 'font-medium text-amber-600' : 'font-medium text-emerald-600'}>
                {pending.length} condition{pending.length !== 1 ? 's' : ''}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Urgent (&lt;3d)</dt>
              <dd className={urgent.length > 0 ? 'font-medium text-destructive' : 'font-medium text-muted-foreground'}>
                {urgent.length}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Exchange target</dt>
              <dd className="font-medium text-foreground text-xs">
                {new Date(deal.exchangeTargetDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
              </dd>
            </div>
          </dl>
        </div>

        {urgent.length > 0 && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
            <span className="font-semibold">{urgent.length} urgent deadline{urgent.length !== 1 ? 's' : ''}:</span>{' '}
            {urgent.map((c) => c.label).join(', ')}
          </div>
        )}
      </div>

      {/* Right — conditions with update controls + thread */}
      <div className="flex flex-col gap-6">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Conditions — click to update</h3>
            <span className="text-xs text-muted-foreground">Conveyancer view</span>
          </div>
          <ConditionsTracker deal={deal} canUpdate={true} onUpdate={onDealUpdated} />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">Stakeholder thread</h3>
          <div className="rounded-xl border border-border bg-card p-4">
            <StakeholderThread deal={deal} viewerRole="conveyancer" />
          </div>
        </div>
      </div>
    </div>
  )
}
