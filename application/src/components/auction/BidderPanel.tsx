'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, Gavel } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface BidderPanelProps {
  budget: number
  currentHigh: number
  suggestedMax: number
  auctionEnded: boolean
  onPlaceBid: (amount: number) => void
}

const fmtPrice = (n: number) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

export default function BidderPanel({
  budget,
  currentHigh,
  suggestedMax,
  auctionEnded,
  onPlaceBid,
}: BidderPanelProps) {
  const headroom = budget - currentHigh
  const [bidding, setBidding] = useState(false)
  const [bidAmount, setBidAmount] = useState(0)
  const [alertRaw, setAlertRaw] = useState('')
  const [alertThreshold, setAlertThreshold] = useState<number | null>(null)
  const alertFired = alertThreshold !== null && currentHigh >= alertThreshold
  const announced = useRef(false)

  // Watch for threshold crossing
  useEffect(() => {
    if (!alertFired || announced.current) return
    announced.current = true
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance(
        `Bidding has reached your target of ${fmtPrice(alertThreshold)}. Current high: ${fmtPrice(currentHigh)}.`
      )
      msg.lang = 'en-AU'
      window.speechSynthesis.speak(msg)
    }
  }, [currentHigh, alertThreshold, alertFired])

  function openBid() {
    setBidAmount(currentHigh + 10000)
    setBidding(true)
  }

  function confirmBid() {
    if (bidAmount <= currentHigh) return
    onPlaceBid(bidAmount)
    setBidding(false)
  }

  const overBudget = bidAmount > budget
  const tooLow = bidAmount <= currentHigh

  return (
    <div className="flex flex-col gap-4">
      {/* Budget summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-muted/20 px-4 py-3">
          <div className="text-xs text-muted-foreground mb-1">Your budget</div>
          <div className="text-lg font-bold tabular-nums text-foreground">{fmtPrice(budget)}</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/20 px-4 py-3">
          <div className="text-xs text-muted-foreground mb-1">Headroom left</div>
          <div className={cn(
            'text-lg font-bold tabular-nums',
            headroom < 100000 ? 'text-destructive' : headroom < 200000 ? 'text-amber-600' : 'text-emerald-600'
          )}>
            {fmtPrice(headroom)}
          </div>
        </div>
      </div>

      {/* AI suggested max */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
        <div className="text-xs text-muted-foreground mb-1">AI suggested max (comps-based)</div>
        <div className="text-lg font-bold tabular-nums text-primary">{fmtPrice(suggestedMax)}</div>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Based on 3 comparable sales within 1km — {fmtPrice(suggestedMax - currentHigh)} above current bid.
        </p>
      </div>

      {/* Alert threshold */}
      {alertFired && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-700 animate-pulse">
          <Bell className="h-3.5 w-3.5 shrink-0" />
          Your price alert has fired — bidding reached {fmtPrice(alertThreshold)}
        </div>
      )}

      {!alertFired && (
        <div className="flex items-center gap-2">
          <Input
            type="text"
            placeholder="Alert me at $1,450,000"
            value={alertRaw}
            onChange={(e) => setAlertRaw(e.target.value)}
            className="h-8 text-xs"
          />
          <Button
            size="sm"
            variant="outline"
            className="h-8 shrink-0 gap-1 text-xs"
            onClick={() => {
              const parsed = parseInt(alertRaw.replace(/[^0-9]/g, ''), 10)
              if (!isNaN(parsed) && parsed > currentHigh) {
                announced.current = false
                setAlertThreshold(parsed)
                setAlertRaw(fmtPrice(parsed))
              }
            }}
          >
            <Bell className="h-3 w-3" />
            Set
          </Button>
        </div>
      )}
      {alertThreshold && !alertFired && (
        <p className="text-[10px] text-muted-foreground">
          Voice alert fires when bidding reaches {fmtPrice(alertThreshold)}
        </p>
      )}

      {/* Place bid */}
      {!auctionEnded && (
        <>
          {!bidding ? (
            <Button
              className="w-full gap-2"
              onClick={openBid}
              disabled={currentHigh >= budget}
            >
              <Gavel className="h-4 w-4" />
              Place Bid
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="text-xs text-muted-foreground">Enter your bid amount</div>
              <Input
                type="number"
                value={bidAmount}
                step={5000}
                min={currentHigh + 1000}
                onChange={(e) => setBidAmount(Number(e.target.value))}
                className={cn('tabular-nums', (overBudget || tooLow) && 'border-destructive')}
              />
              {overBudget && <p className="text-[10px] text-destructive">Exceeds your approved budget</p>}
              {tooLow && !overBudget && <p className="text-[10px] text-destructive">Must be above current high bid</p>}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={overBudget || tooLow}
                  onClick={confirmBid}
                >
                  Confirm {fmtPrice(bidAmount)}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setBidding(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {auctionEnded && (
        <div className="rounded-lg border border-border bg-muted/20 px-4 py-3 text-center text-sm text-muted-foreground">
          Auction concluded — bidding closed.
        </div>
      )}
    </div>
  )
}
