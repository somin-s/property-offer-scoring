'use client'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { SuburbStats } from '@/lib/utils/types'

interface Props {
  data: SuburbStats['growthTrajectory']
}

function formatPrice(value: number) {
  return `$${(value / 1_000_000).toFixed(2)}M`
}

export default function GrowthChart({ data }: Props) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Median Price Growth</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
          <YAxis
            tickFormatter={formatPrice}
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            width={72}
          />
          <Tooltip
            formatter={(value) => [formatPrice(Number(value)), 'Median Price']}
            contentStyle={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 13,
            }}
          />
          <Line
            type="monotone"
            dataKey="medianPrice"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            dot={{ r: 4, fill: 'var(--chart-1)', strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
