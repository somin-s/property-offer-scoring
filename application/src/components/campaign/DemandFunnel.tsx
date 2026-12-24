import { cn } from '@/lib/utils'
import type { FunnelMetrics } from '@/lib/utils/types'

interface DemandFunnelProps {
  funnel: FunnelMetrics
}

const STAGES = [
  { key: 'views',       label: 'Views',       color: 'bg-primary' },
  { key: 'saves',       label: 'Saves',       color: 'bg-primary/80' },
  { key: 'comparisons', label: 'Compared',    color: 'bg-primary/60' },
  { key: 'inspections', label: 'Inspections', color: 'bg-primary/40' },
  { key: 'offers',      label: 'Offers',      color: 'bg-emerald-500' },
] as const

export default function DemandFunnel({ funnel }: DemandFunnelProps) {
  const values: Record<string, number> = {
    views: funnel.views,
    saves: funnel.saves,
    comparisons: funnel.comparisons,
    inspections: funnel.inspections,
    offers: funnel.offers,
  }
  const max = funnel.views

  return (
    <div className="flex flex-col gap-2">
      {STAGES.map((stage, i) => {
        const val = values[stage.key]
        const pct = Math.round((val / max) * 100)
        const prev = i > 0 ? values[STAGES[i - 1].key] : null
        const convRate = prev ? Math.round((val / prev) * 100) : null

        return (
          <div key={stage.key}>
            {convRate !== null && (
              <div className="mb-1 flex items-center gap-1 pl-1">
                <div className="h-3 w-px bg-border" />
                <span className="text-[10px] text-muted-foreground">{convRate}% converted</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <div className="w-20 shrink-0 text-right text-xs font-medium text-muted-foreground">
                {stage.label}
              </div>
              <div className="flex-1 h-7 bg-muted/40 rounded overflow-hidden">
                <div
                  className={cn('h-full rounded transition-all duration-500', stage.color)}
                  style={{ width: `${Math.max(pct, 2)}%` }}
                />
              </div>
              <div className="w-14 shrink-0 text-xs font-semibold tabular-nums text-foreground">
                {val.toLocaleString()}
              </div>
            </div>
          </div>
        )
      })}

      <div className="mt-2 flex gap-4 text-xs text-muted-foreground border-t border-border pt-3">
        <span>Save rate: <strong className="text-foreground">{((funnel.saves / funnel.views) * 100).toFixed(1)}%</strong></span>
        <span>Inspect rate: <strong className="text-foreground">{((funnel.inspections / funnel.saves) * 100).toFixed(1)}% of saves</strong></span>
        <span>Conversion: <strong className="text-foreground">{funnel.conversionRate}%</strong></span>
      </div>
    </div>
  )
}
