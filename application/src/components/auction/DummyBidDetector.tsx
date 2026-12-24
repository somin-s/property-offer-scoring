import { AlertTriangle } from 'lucide-react'
import type { AuctionBid } from '@/lib/utils/types'

interface DummyBidDetectorProps {
  bids: AuctionBid[]
}

export default function DummyBidDetector({ bids }: DummyBidDetectorProps) {
  const suspiciousBids = bids.filter((b) => b.suspicious)
  if (suspiciousBids.length === 0) return null

  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  // Group suspicious bids by bidder
  const byBidder = suspiciousBids.reduce<Record<string, AuctionBid[]>>((acc, b) => {
    if (!acc[b.bidderId]) acc[b.bidderId] = []
    acc[b.bidderId].push(b)
    return acc
  }, {})

  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <div className="mb-3 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
        <span className="text-sm font-semibold text-destructive">AI — Suspicious Bidding Pattern</span>
      </div>

      {Object.entries(byBidder).map(([, bidderBids]) => {
        const label = bidderBids[0].bidderLabel
        const amounts = bidderBids.map((b) => b.amount)
        const increments = bidderBids.slice(1).map((b, i) => b.amount - bidderBids[i].amount)

        // Time delta between suspicious bids in seconds
        const deltas = bidderBids.slice(1).map((b, i) =>
          Math.round((new Date(b.timestamp).getTime() - new Date(bidderBids[i].timestamp).getTime()) / 1000)
        )

        return (
          <div key={label} className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-destructive">{label}</span> placed {bidderBids.length} bids
            {increments.length > 0 && ` at identical +${fmtPrice(increments[0])} increments`}
            {deltas.length > 0 && ` within ${deltas.join('s, ')}s of each bid`}.
            {' '}Amounts: {amounts.map(fmtPrice).join(' → ')}.
            <p className="mt-1 italic text-[10px]">
              Pattern consistent with known dummy-bidding tactics. NSW penalty for dummy bidding: up to $55,000 per offence.
            </p>
          </div>
        )
      })}
    </div>
  )
}
