'use client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { Suburb } from '@/lib/utils/types'

interface Props {
  liveability: Suburb['liveability']
  overallScore: number
}

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
]

export default function LiveabilityScore({ liveability, overallScore }: Props) {
  const data = [
    { name: 'Transport', score: liveability.transport },
    { name: 'Dining', score: liveability.dining },
    { name: 'Parks', score: liveability.parks },
    { name: 'Safety', score: liveability.safety },
  ]

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Liveability</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-foreground">{overallScore}</span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }} barSize={28}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
          <Tooltip
            formatter={(value) => [`${value}/100`, 'Score']}
            contentStyle={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 13,
            }}
          />
          <Bar dataKey="score" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
