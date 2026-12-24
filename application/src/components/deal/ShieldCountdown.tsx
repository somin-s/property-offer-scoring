import { useNow } from '@/lib/useNow'
import { cn } from '@/lib/utils'
import type { Deal } from '@/lib/utils/types'

interface ShieldCountdownProps {
  deal: Deal
}

export default function ShieldCountdown({ deal }: ShieldCountdownProps) {
  const now = useNow()
  const exchange = new Date(deal.exchangeTargetDate).getTime()
  const created = new Date(deal.createdAt).getTime()
  const totalMs = exchange - created
  const remainingMs = Math.max(0, exchange - now)
  const daysRemaining = Math.ceil(remainingMs / (1000 * 60 * 60 * 24))
  const progress = Math.max(0, Math.min(1, remainingMs / totalMs))

  const hasFailedCondition = deal.conditions.some((c) => c.status === 'failed')
  const zone =
    deal.status === 'collapsed'
      ? 'collapsed'
      : deal.status === 'exchanged'
      ? 'exchanged'
      : hasFailedCondition || daysRemaining < 7
      ? 'red'
      : daysRemaining < 14
      ? 'amber'
      : 'green'

  type Zone = 'green' | 'amber' | 'red' | 'collapsed' | 'exchanged'
  const zoneConfig: Record<Zone, { label: string; color: string; ringColor: string; bg: string }> = {
    green:     { label: 'Protected',  color: 'text-emerald-600', ringColor: '#10b981', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    amber:     { label: 'At Risk',    color: 'text-amber-600',   ringColor: '#f59e0b', bg: 'bg-amber-500/10 border-amber-500/30' },
    red:       { label: 'Critical',   color: 'text-destructive', ringColor: '#ef4444', bg: 'bg-destructive/10 border-destructive/30' },
    collapsed: { label: 'Collapsed',  color: 'text-muted-foreground', ringColor: '#94a3b8', bg: 'bg-muted/30 border-border' },
    exchanged: { label: 'Exchanged',  color: 'text-primary',     ringColor: '#6366f1', bg: 'bg-primary/10 border-primary/30' },
  }

  const cfg = zoneConfig[zone as Zone]

  const SIZE = 120
  const STROKE = 8
  const R = (SIZE - STROKE) / 2
  const CIRCUMFERENCE = 2 * Math.PI * R
  const dashOffset = CIRCUMFERENCE * (1 - progress)

  const displayText =
    zone === 'exchanged' ? '✓' : zone === 'collapsed' ? '✗' : String(daysRemaining)
  const subText =
    zone === 'exchanged' ? 'Exchanged' : zone === 'collapsed' ? 'Collapsed' : 'days left'

  return (
    <div className={cn('rounded-xl border p-5 flex flex-col items-center gap-4 text-center', cfg.bg)}>
      {/* Ring */}
      <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="absolute inset-0 -rotate-90">
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE}
            className="text-foreground/10"
          />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            stroke={cfg.ringColor}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="relative flex flex-col items-center leading-tight">
          <span className={cn('text-3xl font-bold tabular-nums', cfg.color)}>{displayText}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{subText}</span>
        </div>
      </div>

      <div>
        <div className={cn('text-sm font-semibold', cfg.color)}>{cfg.label}</div>
        <div className="text-xs text-muted-foreground">
          Exchange target:{' '}
          {new Date(deal.exchangeTargetDate).toLocaleDateString('en-AU', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </div>
      </div>

      {zone === 'red' && !hasFailedCondition && (
        <p className="text-xs text-destructive">
          Exchange window closing — satisfy all conditions urgently.
        </p>
      )}
      {hasFailedCondition && (
        <p className="text-xs text-destructive">
          A condition has failed. Contact your conveyancer immediately.
        </p>
      )}
    </div>
  )
}
