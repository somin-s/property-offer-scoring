'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'
import type { AuctionBid } from '@/lib/utils/types'

interface BidTimelineProps {
  bids: AuctionBid[]
  startsAt: string
  reserve: number
}

const BIDDER_COLORS: Record<string, string> = {
  'bidder-a': '#6366f1',
  'bidder-b': '#10b981',
  'bidder-c': '#f59e0b',
  'you':      '#2563eb',
}

const fmtM = (n: number) => `$${(n / 1000000).toFixed(2)}M`
const fmtFull = (n: number) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function BidDot(props: any) {
  const { cx, cy, payload } = props
  if (cx == null || cy == null || !payload) return null
  const fill = payload.suspicious
    ? '#ef4444'
    : (BIDDER_COLORS[payload.bidderId] ?? '#94a3b8')
  return (
    <circle cx={cx} cy={cy} r={5} fill={fill} stroke="white" strokeWidth={1.5} />
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <div className="font-semibold text-foreground mb-0.5">{fmtFull(d.amount)}</div>
      <div className="text-muted-foreground">{d.bidderLabel} · +{d.minuteLabel}</div>
      {d.suspicious && <div className="text-destructive mt-0.5">⚠ AI flagged</div>}
    </div>
  )
}

export default function BidTimeline({ bids, startsAt, reserve }: BidTimelineProps) {
  const start = new Date(startsAt).getTime()

  const data = bids.map((b) => ({
    ...b,
    minutes: Math.round((new Date(b.timestamp).getTime() - start) / 60000),
    minuteLabel: `${Math.round((new Date(b.timestamp).getTime() - start) / 60000)}m`,
  }))

  if (data.length === 0) return null

  const minY = Math.floor((data[0].amount * 0.97) / 50000) * 50000
  const maxY = Math.ceil((data[data.length - 1].amount * 1.03) / 50000) * 50000

  return (
    <div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
          <XAxis
            dataKey="minuteLabel"
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={fmtM}
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
            width={52}
            domain={[minY, maxY]}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={reserve}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            label={{ value: 'Reserve', position: 'insideTopRight', fill: '#f59e0b', fontSize: 10 }}
          />
          <Line
            dataKey="amount"
            stroke="var(--primary)"
            strokeWidth={2}
            dot={<BidDot />}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Bid log */}
      <div className="mt-3 flex flex-col gap-1 max-h-36 overflow-y-auto">
        {[...bids].reverse().map((b) => (
          <div key={b.id} className="flex items-center gap-3 text-xs">
            <span
              className="font-medium shrink-0"
              style={{ color: b.suspicious ? '#ef4444' : (BIDDER_COLORS[b.bidderId] ?? 'var(--foreground)') }}
            >
              {b.bidderLabel}{b.suspicious ? ' ⚠' : ''}
            </span>
            <span className="tabular-nums font-semibold text-foreground">{fmtFull(b.amount)}</span>
            <span className="ml-auto text-muted-foreground tabular-nums shrink-0">
              {new Date(b.timestamp).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
