import { cn } from '@/lib/utils'
import type { Campaign } from '@/lib/utils/types'

interface DemandBySuburbProps {
  demand: Campaign['demandBySuburb']
}

export default function DemandBySuburb({ demand }: DemandBySuburbProps) {
  const max = demand[0]?.pct ?? 1

  return (
    <div className="flex flex-col gap-2">
      {demand.map((d, i) => (
        <div key={d.suburb} className="flex items-center gap-3">
          <div className="w-24 shrink-0 text-right text-xs font-medium text-muted-foreground truncate">
            {d.suburb}
          </div>
          <div className="flex-1 h-6 bg-muted/40 rounded overflow-hidden">
            <div
              className={cn(
                'h-full rounded transition-all duration-500',
                i === 0 ? 'bg-primary' :
                i === 1 ? 'bg-primary/70' :
                i === 2 ? 'bg-primary/50' :
                'bg-primary/30'
              )}
              style={{ width: `${(d.pct / max) * 100}%` }}
            />
          </div>
          <div className="w-10 shrink-0 text-xs font-semibold tabular-nums text-foreground text-right">
            {d.pct}%
          </div>
        </div>
      ))}
      <p className="mt-1 text-[10px] text-muted-foreground">
        Based on saved-search suburb clustering — {demand.reduce((s, d) => s + d.count, 0).toLocaleString()} buyer signals
      </p>
    </div>
  )
}
