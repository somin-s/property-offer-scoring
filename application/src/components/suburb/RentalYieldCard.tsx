import { TrendingUp } from 'lucide-react'
import type { SuburbStats } from '@/lib/utils/types'

interface Props {
  stats: SuburbStats
}

export default function RentalYieldCard({ stats }: Props) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-accent" />
        <span className="text-sm font-semibold text-foreground">Rental Yield</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold text-foreground">{stats.grossYield.toFixed(1)}%</span>
        <span className="text-sm text-muted-foreground">gross p.a.</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
        <div>
          <div className="text-xs text-muted-foreground">Median rent</div>
          <div className="mt-0.5 text-base font-semibold text-foreground">
            ${stats.medianRent.toLocaleString('en-AU')}/wk
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Median price</div>
          <div className="mt-0.5 text-base font-semibold text-foreground">
            ${(stats.medianPrice / 1_000_000).toFixed(2)}M
          </div>
        </div>
      </div>
    </div>
  )
}
