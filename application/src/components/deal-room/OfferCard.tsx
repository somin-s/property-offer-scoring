import { Clock, CheckCircle, XCircle, ArrowLeftRight, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import CredibilityBar from './CredibilityBar'
import type { Offer } from '@/lib/utils/types'

type Mode = 'buyer-rival' | 'seller' | 'agent'

const STATUS_CONFIG: Record<Offer['status'], { label: string; color: string; icon: React.ReactNode }> = {
  active:    { label: 'Active',    color: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20', icon: <Clock className="h-3 w-3" /> },
  accepted:  { label: 'Accepted',  color: 'bg-primary/10 text-primary border-primary/20',            icon: <CheckCircle className="h-3 w-3" /> },
  countered: { label: 'Countered', color: 'bg-amber-500/10 text-amber-600 border-amber-500/20',      icon: <ArrowLeftRight className="h-3 w-3" /> },
  declined:  { label: 'Declined',  color: 'bg-destructive/10 text-destructive border-destructive/20', icon: <XCircle className="h-3 w-3" /> },
  withdrawn: { label: 'Withdrawn', color: 'bg-muted text-muted-foreground border-border',            icon: <Minus className="h-3 w-3" /> },
}

const CONDITION_LABELS: Record<string, string> = {
  finance: 'Finance',
  'building-pest': 'B&P',
  strata: 'Strata',
  'sale-of-existing': 'Sale of existing',
  custom: 'Custom',
}

interface OfferCardProps {
  offer: Offer
  mode: Mode
  isAIPick?: boolean
  dealLocked?: boolean
  onAccept?: () => void
  onCounter?: () => void
  onDecline?: () => void
}

export default function OfferCard({
  offer,
  mode,
  isAIPick,
  dealLocked,
  onAccept,
  onCounter,
  onDecline,
}: OfferCardProps) {
  const status = STATUS_CONFIG[offer.status]
  const fmt = (n: number) => n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-4',
        isAIPick ? 'border-primary ring-1 ring-primary/30' : 'border-border'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          {isAIPick && (
            <span className="mb-1 inline-block rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
              AI Pick
            </span>
          )}
          <div className="text-xs font-medium text-muted-foreground">{offer.buyerAlias}</div>
        </div>
        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium', status.color)}>
          {status.icon}
          {status.label}
        </span>
      </div>

      {/* Price */}
      <div>
        <div className="text-2xl font-bold text-foreground tabular-nums">{fmt(offer.price)}</div>
        {offer.counterPrice && (
          <div className="mt-0.5 text-xs text-amber-600">
            Counter: {fmt(offer.counterPrice)}
            {offer.counterNote && <span className="ml-1 text-muted-foreground">— {offer.counterNote}</span>}
          </div>
        )}
      </div>

      {/* Credibility */}
      <CredibilityBar
        score={offer.credibilityScore}
        badges={offer.badges}
        showBadges={mode !== 'buyer-rival'}
        size="sm"
      />

      {/* Details (not shown to rival buyers) */}
      {mode !== 'buyer-rival' && (
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>{offer.depositPct}% deposit</span>
          <span>·</span>
          <span>{offer.settlementDays}d settlement</span>
          {offer.conditions.length > 0 && (
            <>
              <span>·</span>
              <span className="text-amber-600">
                {offer.conditions.map((c) => CONDITION_LABELS[c.type] ?? c.type).join(', ')}
              </span>
            </>
          )}
          {offer.conditions.length === 0 && (
            <>
              <span>·</span>
              <span className="text-emerald-600">Clean offer</span>
            </>
          )}
        </div>
      )}

      {/* Seller action buttons — hidden once another offer on the listing is accepted */}
      {mode === 'seller' && offer.status === 'active' && !dealLocked && (
        <div className="flex gap-1.5 pt-1">
          <Button size="sm" className="flex-1 h-7 text-xs" onClick={onAccept}>Accept</Button>
          <Button size="sm" variant="outline" className="flex-1 h-7 text-xs" onClick={onCounter}>Counter</Button>
          <Button size="sm" variant="ghost" className="flex-1 h-7 text-xs text-destructive hover:text-destructive" onClick={onDecline}>Decline</Button>
        </div>
      )}
      {mode === 'seller' && offer.status === 'active' && dealLocked && (
        <p className="pt-1 text-[11px] text-muted-foreground italic">
          Deal already accepted elsewhere — no actions available.
        </p>
      )}

      {/* AI rationale (seller + agent) */}
      {mode !== 'buyer-rival' && offer.aiRationale && (
        <p className="text-[11px] leading-relaxed text-muted-foreground italic border-t border-border pt-2">
          {offer.aiRationale}
        </p>
      )}
    </div>
  )
}
