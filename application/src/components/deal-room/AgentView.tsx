import { Clock, CheckCircle, XCircle, ArrowLeftRight, Minus, AlertCircle } from 'lucide-react'
import type { Offer, OfferEvent } from '@/lib/utils/types'

interface AgentViewProps {
  offers: Offer[]
}

const EVENT_CONFIG: Record<OfferEvent['type'], { label: string; icon: React.ReactNode; color: string }> = {
  submitted:  { label: 'Offer submitted',   icon: <Clock className="h-3.5 w-3.5" />,           color: 'text-primary' },
  countered:  { label: 'Counter sent',       icon: <ArrowLeftRight className="h-3.5 w-3.5" />,  color: 'text-amber-600' },
  accepted:   { label: 'Offer accepted',     icon: <CheckCircle className="h-3.5 w-3.5" />,     color: 'text-emerald-600' },
  declined:   { label: 'Offer declined',     icon: <XCircle className="h-3.5 w-3.5" />,         color: 'text-destructive' },
  withdrawn:  { label: 'Offer withdrawn',    icon: <Minus className="h-3.5 w-3.5" />,           color: 'text-muted-foreground' },
}

export default function AgentView({ offers }: AgentViewProps) {
  // Flatten all events across all offers, attach offer alias
  type EventRow = OfferEvent & { offerAlias: string; offerId: string; price: number }
  const events: EventRow[] = offers
    .flatMap((o) =>
      o.history.map((e) => ({
        ...e,
        offerAlias: o.buyerAlias,
        offerId: o.id,
        price: e.amount ?? o.price,
      }))
    )
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())

  const activeOffers = offers.filter((o) => o.status === 'active')
  const needsAction = offers.filter((o) => o.status === 'countered')
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })
  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      {/* Activity log */}
      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Activity log</h3>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <ol className="relative border-l border-border">
            {events.map((e, i) => {
              const cfg = EVENT_CONFIG[e.type]
              return (
                <li key={i} className="mb-6 ml-4">
                  <div className={`absolute -left-1.5 mt-1 h-3 w-3 rounded-full border border-background ${e.type === 'accepted' ? 'bg-emerald-500' : e.type === 'declined' || e.type === 'withdrawn' ? 'bg-muted' : 'bg-primary'}`} />
                  <div className="flex items-start gap-2">
                    <div className={`mt-0.5 shrink-0 ${cfg.color}`}>{cfg.icon}</div>
                    <div>
                      <p className="text-sm text-foreground">
                        <span className="font-medium">{e.offerAlias}</span>
                        {' — '}{cfg.label}
                        {' at '}
                        <span className="font-medium">{fmtPrice(e.price)}</span>
                      </p>
                      {e.note && <p className="mt-0.5 text-xs text-muted-foreground">&quot;{e.note}&quot;</p>}
                      <p className="mt-0.5 text-xs text-muted-foreground">{fmtTime(e.at)}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {/* Right panel: summary + action queue */}
      <div className="flex flex-col gap-4">
        {/* Summary */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Deal summary</h3>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total offers</dt>
              <dd className="font-medium text-foreground">{offers.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Active</dt>
              <dd className="font-medium text-emerald-600">{activeOffers.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Avg credibility</dt>
              <dd className="font-medium text-foreground">
                {activeOffers.length
                  ? Math.round(activeOffers.reduce((s, o) => s + o.credibilityScore, 0) / activeOffers.length)
                  : '—'}
                /100
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Highest offer</dt>
              <dd className="font-medium text-foreground">
                {activeOffers.length ? fmtPrice(Math.max(...activeOffers.map((o) => o.price))) : '—'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Pending actions */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Pending actions</h3>
          {needsAction.length === 0 && activeOffers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending actions.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {needsAction.map((o) => (
                <li key={o.id} className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-3">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <p className="text-xs text-foreground">
                    <span className="font-medium">{o.buyerAlias}</span> awaiting response to counter at{' '}
                    {o.counterPrice ? fmtPrice(o.counterPrice) : '—'}
                  </p>
                </li>
              ))}
              {activeOffers.length > 0 && needsAction.length === 0 && (
                <li className="flex items-start gap-2 rounded-lg bg-muted/50 p-3">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    {activeOffers.length} active offer{activeOffers.length > 1 ? 's' : ''} awaiting vendor decision.
                  </p>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
