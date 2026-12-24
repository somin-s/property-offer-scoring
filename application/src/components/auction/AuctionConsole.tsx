'use client'

import { createBidTimers } from './bidTimers'
import { appendBid } from './appendBid'
import { useNow } from '@/lib/useNow'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Gavel, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Auction, AuctionBid, AuctionStatus } from '@/lib/utils/types'
import ReserveStatus from './ReserveStatus'
import BidTimeline from './BidTimeline'
import BidderPanel from './BidderPanel'
import MarketContext from './MarketContext'
import DummyBidDetector from './DummyBidDetector'

// Scripted competitor bids fire after the seed bids.
// Each entry = increment above current high + delay before it fires.
const SCRIPTED_INCREMENTS = [20000, 20000, 18000, 17000, 15000, 15000]
const SCRIPTED_DELAYS     = [ 8000,  9000, 10000,  8000, 12000, 10000] // ms
const BIDDER_A = { id: 'bidder-a', label: 'Bidder A' }
const BIDDER_B = { id: 'bidder-b', label: 'Bidder B' }
const BIDDER_SEQ = [BIDDER_A, BIDDER_B, BIDDER_A, BIDDER_B, BIDDER_A, BIDDER_B]

type Role = 'buyer' | 'seller' | 'agent'

const ROLE_TABS: { role: Role; label: string }[] = [
  { role: 'buyer',  label: 'Buyer'  },
  { role: 'seller', label: 'Seller' },
  { role: 'agent',  label: 'Agent'  },
]

interface AuctionConsoleProps {
  auction: Auction
  listingAddress: string
  listingPrice: number
}

const fmtPrice = (n: number) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

export default function AuctionConsole({ auction, listingAddress, listingPrice }: AuctionConsoleProps) {
  const [role, setRole] = useState<Role>('buyer')
  const [liveBids, setLiveBids] = useState<AuctionBid[]>([])
  const [scriptStep, setScriptStep] = useState(0)
  const [isRunning, setIsRunning] = useState(true)
  const [auctionStatus, setAuctionStatus] = useState<AuctionStatus>(auction.status)

  const [bidTimers] = useState(() => createBidTimers(auction.status))
  useEffect(() => bidTimers.cancelAll, [bidTimers])

  const allBids: AuctionBid[] = [...auction.bids, ...liveBids]
  const currentHigh = allBids.reduce((m, b) => Math.max(m, b.amount), 0)
  const auctionEnded = auctionStatus === 'sold' || auctionStatus === 'passed-in'

  // Scripted replay — fires one bid per step
  useEffect(() => {
    if (!isRunning || auctionEnded || scriptStep >= SCRIPTED_INCREMENTS.length) return

    const increment = SCRIPTED_INCREMENTS[scriptStep]
    const delay = SCRIPTED_DELAYS[scriptStep]
    const bidder = BIDDER_SEQ[scriptStep]

    return bidTimers.schedule(() => {
      const newBid = {
        id: `live-${scriptStep}`,
        auctionId: auction.id,
        bidderId: bidder.id,
        bidderLabel: bidder.label,
        timestamp: new Date().toISOString(),
      }
      setLiveBids((prev) => appendBid(auction.bids, prev, newBid, increment))
      setScriptStep((s) => s + 1)
    }, delay)
  }, [bidTimers, scriptStep, isRunning, auctionEnded, auction.bids, auction.id])

  function handlePlaceBid(amount: number) {
    if (bidTimers.ended()) return
    setIsRunning(false)
    const userBid: AuctionBid = {
      id: `you-${Date.now()}`,
      auctionId: auction.id,
      bidderId: 'you',
      bidderLabel: 'You',
      amount,
      timestamp: new Date().toISOString(),
    }
    setLiveBids((prev) => [...prev, userBid])

    // Counter-bid 8 seconds later, then resume scripted sequence
    bidTimers.schedule(() => {
      const counter = {
        id: `counter-${Date.now()}`,
        auctionId: auction.id,
        bidderId: 'bidder-a',
        bidderLabel: 'Bidder A',
        timestamp: new Date().toISOString(),
      }
      setLiveBids((prev) => appendBid(auction.bids, prev, counter, 15000))
      setScriptStep((s) => s + 1)
      setIsRunning(true)
    }, 8000)
  }

  function handleHammer(status: 'sold' | 'passed-in') {
    if (bidTimers.ended()) return
    bidTimers.close(status)
    setIsRunning(false)
    setAuctionStatus(status)
    // Persist to API (best-effort)
    fetch(`/api/auction/${auction.listingId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => {})
  }

  const now = useNow()
  const elapsedMin = Math.round((now - new Date(auction.startsAt).getTime()) / 60000)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href={`/property/${auction.listingId}`} className="flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to property
        </Link>
        <span>/</span>
        <span className="text-foreground">Auction Console</span>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Gavel className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold text-foreground">Auction Console</h1>
              {!auctionEnded && (
                <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold text-destructive">
                  <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse inline-block" />
                  LIVE
                </span>
              )}
              {auctionStatus === 'sold' && (
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">SOLD</span>
              )}
              {auctionStatus === 'passed-in' && (
                <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700">PASSED IN</span>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {listingAddress}
            <span className="ml-2 text-muted-foreground/60">·</span>
            <span className="ml-2">{auction.registeredBidders} registered bidders · {elapsedMin} min elapsed</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex overflow-hidden rounded-lg border border-border bg-muted/30">
            {ROLE_TABS.map(({ role: r, label }) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={cn(
                  'px-4 py-2 text-sm font-medium transition-colors',
                  role === r ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Demo hint */}
      <div className="mb-6 rounded-lg border border-border bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Demo mode:</span>{' '}
        {role === 'buyer'  && 'You are a registered bidder. Competitor bids arrive live. Use "Place Bid" to join — a counter-bid follows in 8s.'}
        {role === 'seller' && 'You are the vendor. Watch reserve status and bid progression in real time.'}
        {role === 'agent'  && 'You are the auctioneer. Use the Hammer buttons to call the auction when ready.'}
      </div>

      {/* Reserve status banner */}
      <div className="mb-6">
        <ReserveStatus
          reserve={auction.reserve}
          currentHigh={currentHigh}
          reserveDisclosedAt={auction.reserveDisclosedAt}
        />
      </div>

      {/* Post-auction banner */}
      {auctionStatus === 'sold' && (
        <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-5 py-4 text-center">
          <div className="text-lg font-bold text-emerald-700">Hammer — Sold at {fmtPrice(currentHigh)}</div>
          <p className="mt-1 text-sm text-muted-foreground">Contracts will be exchanged shortly. Conditions tracker active.</p>
        </div>
      )}
      {auctionStatus === 'passed-in' && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 px-5 py-4">
          <div className="mb-2 text-base font-bold text-amber-700">Property passed in at {fmtPrice(currentHigh)}</div>
          <p className="mb-3 text-sm text-muted-foreground">
            Opening private negotiation with the highest bidder. Deal Room now active.
          </p>
          <Link
            href={`/property/${auction.listingId}/deal-room`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
          >
            <Users className="h-4 w-4" />
            Open Deal Room with highest bidder
          </Link>
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          {/* Bid timeline */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Live Bid Timeline</h3>
              <span className="text-xs text-muted-foreground tabular-nums">{allBids.length} bids so far</span>
            </div>
            <BidTimeline bids={allBids} startsAt={auction.startsAt} reserve={auction.reserve} />
          </div>

          {/* Dummy bid detector */}
          <DummyBidDetector bids={allBids} />

          {/* Market context */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Market Context</h3>
            <MarketContext
              clearanceRateSuburb={auction.clearanceRateSuburb}
              clearanceRatePriceBand={auction.clearanceRatePriceBand}
              recentComps={auction.recentComps}
              reserve={auction.reserve}
              listingPrice={listingPrice}
            />
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Buyer panel */}
          {role === 'buyer' && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold text-foreground">Your Position</h3>
              <BidderPanel
                budget={auction.buyerBudget}
                currentHigh={currentHigh}
                suggestedMax={auction.suggestedMax}
                auctionEnded={auctionEnded}
                onPlaceBid={handlePlaceBid}
              />
            </div>
          )}

          {/* Seller panel */}
          {role === 'seller' && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 text-sm font-semibold text-foreground">Reserve Progress</h3>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Reserve</span>
                  <span className="font-semibold tabular-nums text-foreground">{fmtPrice(auction.reserve)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current high</span>
                  <span className="font-semibold tabular-nums text-foreground">{fmtPrice(currentHigh)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Above reserve</span>
                  <span className={cn('font-semibold tabular-nums', currentHigh >= auction.reserve ? 'text-emerald-700' : 'text-amber-700')}>
                    {currentHigh >= auction.reserve ? '+' : ''}{fmtPrice(currentHigh - auction.reserve)}
                  </span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', currentHigh >= auction.reserve ? 'bg-emerald-500' : 'bg-amber-500')}
                    style={{ width: `${Math.min(100, Math.round((currentHigh / (auction.reserve * 1.15)) * 100))}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {auction.registeredBidders} registered bidders · clearance {auction.clearanceRateSuburb}% this suburb
                </p>
              </div>
            </div>
          )}

          {/* Agent panel */}
          {role === 'agent' && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
              <h3 className="mb-3 text-sm font-semibold text-amber-700">Auctioneer Controls</h3>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">On the market at</span>
                  <span className="font-semibold tabular-nums text-foreground">{fmtPrice(auction.reserve)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current high bid</span>
                  <span className="font-semibold tabular-nums text-foreground">{fmtPrice(currentHigh)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Registered bidders</span>
                  <span className="font-semibold text-foreground">{auction.registeredBidders}</span>
                </div>
                <div className="mt-2 flex flex-col gap-2">
                  <Button
                    className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={auctionEnded}
                    onClick={() => handleHammer('sold')}
                  >
                    <Gavel className="h-4 w-4" />
                    Hammer — Sold at {fmtPrice(currentHigh)}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2 border-amber-500/50 text-amber-700 hover:bg-amber-500/10"
                    disabled={auctionEnded}
                    onClick={() => handleHammer('passed-in')}
                  >
                    Passed In — open Deal Room
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground italic">
                  &quot;Going once, going twice…&quot; — call the auction when bidding stalls.
                </p>
              </div>
            </div>
          )}

          {/* Stats card */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Auction Stats</h3>
            <div className="flex flex-col gap-2 text-sm">
              {[
                { label: 'Total bids',        value: allBids.length.toString() },
                { label: 'Opening bid',       value: fmtPrice(auction.bids[0]?.amount ?? 0) },
                { label: 'Current high',      value: fmtPrice(currentHigh) },
                { label: 'Total gain',        value: fmtPrice(currentHigh - (auction.bids[0]?.amount ?? 0)) },
                { label: 'Elapsed',           value: `${elapsedMin} min` },
              ].map((s) => (
                <div key={s.label} className="flex justify-between">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-medium tabular-nums text-foreground">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
