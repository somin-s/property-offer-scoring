import { cn } from '@/lib/utils'
import type { Campaign } from '@/lib/utils/types'

interface AgentPerformanceProps {
  stats: Campaign['agentStats']
}

function delta(agent: number, suburb: number, lowerIsBetter = false) {
  const better = lowerIsBetter ? agent < suburb : agent > suburb
  const diff = Math.abs(agent - suburb)
  return { better, diff }
}

export default function AgentPerformance({ stats }: AgentPerformanceProps) {
  const metrics = [
    {
      label: 'Clearance rate',
      agent: `${stats.clearanceRate}%`,
      suburb: `${stats.suburbClearanceRate}%`,
      ...delta(stats.clearanceRate, stats.suburbClearanceRate),
      diffLabel: `${Math.abs(stats.clearanceRate - stats.suburbClearanceRate)}pp`,
    },
    {
      label: 'Avg days on market',
      agent: `${stats.avgDaysOnMarket}d`,
      suburb: `${stats.suburbAvgDaysOnMarket}d`,
      ...delta(stats.avgDaysOnMarket, stats.suburbAvgDaysOnMarket, true),
      diffLabel: `${Math.abs(stats.avgDaysOnMarket - stats.suburbAvgDaysOnMarket)}d`,
    },
    {
      label: 'Sales (12 months)',
      agent: stats.totalSales.toString(),
      suburb: '—',
      better: true,
      diff: 0,
      diffLabel: 'in suburb',
    },
  ]

  return (
    <div className="flex flex-col gap-3">
      {metrics.map((m) => (
        <div key={m.label} className="flex items-center gap-4 rounded-lg border border-border bg-card px-4 py-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground mb-1">{m.label}</div>
            <div className="flex items-baseline gap-3">
              <span className="text-lg font-bold text-foreground tabular-nums">{m.agent}</span>
              {m.suburb !== '—' && (
                <span className="text-xs text-muted-foreground">vs {m.suburb} suburb avg</span>
              )}
              {m.suburb === '—' && (
                <span className="text-xs text-muted-foreground">{m.diffLabel}</span>
              )}
            </div>
          </div>
          {m.suburb !== '—' && (
            <div className={cn(
              'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
              m.better
                ? 'bg-emerald-500/10 text-emerald-700'
                : 'bg-amber-500/10 text-amber-700'
            )}>
              {m.better ? '▲' : '▼'} {m.diffLabel} {m.better ? 'better' : 'vs avg'}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
