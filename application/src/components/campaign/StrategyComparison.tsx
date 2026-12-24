import { cn } from '@/lib/utils'
import type { StrategyRecommendation } from '@/lib/utils/types'

interface StrategyComparisonProps {
  options: StrategyRecommendation[]
}

const METHOD_COLORS: Record<string, string> = {
  'auction':        'border-primary/40 bg-primary/5',
  'private-treaty': 'border-border bg-card',
  'openn-style':    'border-amber-500/30 bg-amber-500/5',
}

const METHOD_BADGE: Record<string, string> = {
  'auction':        'bg-primary/10 text-primary',
  'private-treaty': 'bg-muted text-muted-foreground',
  'openn-style':    'bg-amber-500/10 text-amber-700',
}

export default function StrategyComparison({ options }: StrategyComparisonProps) {
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {options.map((opt) => {
        const range = opt.estimatedPriceMax - opt.estimatedPriceMin
        const minPct = 0
        const maxPct = 100
        void minPct; void maxPct; void range

        return (
          <div
            key={opt.method}
            className={cn(
              'relative flex flex-col gap-3 rounded-xl border p-4',
              METHOD_COLORS[opt.method],
              opt.recommended && 'ring-1 ring-primary/40'
            )}
          >
            {opt.recommended && (
              <span className="absolute -top-2.5 left-4 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                AI Recommended
              </span>
            )}

            <div>
              <span className={cn('inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold mb-1', METHOD_BADGE[opt.method])}>
                {opt.label}
              </span>
              <div className="text-base font-bold text-foreground">
                {fmtPrice(opt.estimatedPriceMin)}
                <span className="text-sm font-normal text-muted-foreground"> – </span>
                {fmtPrice(opt.estimatedPriceMax)}
              </div>
            </div>

            {/* Price range bar */}
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn('h-full rounded-full', opt.recommended ? 'bg-primary' : 'bg-muted-foreground/40')}
                style={{ width: `${Math.round((opt.estimatedPriceMax / (options[0].estimatedPriceMax * 1.05)) * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>~{opt.estimatedDaysOnMarket} days on market</span>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">{opt.rationale}</p>
          </div>
        )
      })}
    </div>
  )
}
