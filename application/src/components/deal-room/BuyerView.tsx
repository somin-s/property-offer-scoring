'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles, TrendingUp, Lock, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import OfferForm from './OfferForm'
import OfferCard from './OfferCard'
import CredibilityBar from './CredibilityBar'
import type { Offer } from '@/lib/utils/types'

interface BuyerViewProps {
  listingId: string
  listingPrice: number
  offers: Offer[]
  onRefresh: () => void
}

function getCoachingTip(myOffer: Offer, allOffers: Offer[]): string {
  const active = allOffers.filter((o) => o.status === 'active')
  const sorted = [...active].sort(
    (a, b) => b.credibilityScore - a.credibilityScore || b.price - a.price
  )
  const myRank = sorted.findIndex((o) => o.id === myOffer.id) + 1
  const total = sorted.length

  if (myRank === 1) {
    return `You're ranked #1 of ${total}. Strong position — consider whether the vendor might prefer your settlement timeline.`
  }

  const earnedTypes = new Set(myOffer.badges.map((b) => b.type))
  const order = ['finance-ready', 'deposit-proof', 'contract-reviewed', 'inspection-attended'] as const
  const pts: Record<string, number> = { 'finance-ready': 30, 'deposit-proof': 25, 'contract-reviewed': 20, 'inspection-attended': 15 }
  const labels: Record<string, string> = { 'finance-ready': 'Finance-Ready', 'deposit-proof': 'Deposit-Proof', 'contract-reviewed': 'Contract-Reviewed', 'inspection-attended': 'Inspection-Attended' }
  const missing = order.filter((t) => !earnedTypes.has(t))

  if (missing.length > 0) {
    return `You're ranked #${myRank} of ${total}. Earning the ${labels[missing[0]]} badge (+${pts[missing[0]]} pts) could lift your position.`
  }

  const leader = sorted[0]
  const gap = leader.price - myOffer.price
  if (gap > 0) {
    return `You're ranked #${myRank} of ${total}. All badges earned — the gap to #1 is $${(gap / 1000).toFixed(0)}k in price.`
  }

  return `You're ranked #${myRank} of ${total}. Consider whether removing conditions would strengthen your position.`
}

export default function BuyerView({ listingId, listingPrice, offers, onRefresh }: BuyerViewProps) {
  const myOffer = offers.find((o) => o.buyerId === 'demo-buyer')
  const rivals = offers.filter((o) => o.buyerId !== 'demo-buyer' && o.status === 'active')
  const acceptedOffer = offers.find((o) => o.status === 'accepted')
  const dealLocked = Boolean(acceptedOffer)
  const someoneElseWon = dealLocked && acceptedOffer?.buyerId !== 'demo-buyer'
  const buyerWon = dealLocked && acceptedOffer?.buyerId === 'demo-buyer'

  const [dealId, setDealId] = useState<string | null>(null)
  useEffect(() => {
    if (!buyerWon || dealId) return
    let cancelled = false
    void (async () => {
      const res = await fetch(`/api/deals?listing=${listingId}`)
      if (!res.ok || cancelled) return
      const deal: { id?: string } = await res.json().catch(() => ({}))
      if (deal.id && !cancelled) setDealId(deal.id)
    })()
    return () => { cancelled = true }
  }, [buyerWon, dealId, listingId])

  if (!myOffer) {
    if (dealLocked) {
      return (
        <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6">
          <div className="mb-3 flex items-center gap-2 text-muted-foreground">
            <Lock className="h-4 w-4" />
            <span className="text-sm font-semibold">Listing no longer accepting offers</span>
          </div>
          <p className="text-sm text-foreground">
            The vendor has accepted another buyer&apos;s offer on this property.
            Only one offer can be accepted per listing, so no new offers are being taken.
          </p>
        </div>
      )
    }
    return (
      <div className="mx-auto max-w-xl">
        <h2 className="mb-1 text-lg font-semibold text-foreground">Submit your offer</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Your offer is visible to the selling agent. Build your credibility score to stand out.
        </p>
        <OfferForm listingId={listingId} listingPrice={listingPrice} onSubmitted={onRefresh} />
      </div>
    )
  }

  const tip = getCoachingTip(myOffer, offers)
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <div className="flex flex-col gap-6">
      {/* Counter offer banner */}
      {myOffer.status === 'countered' && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="mb-1 flex items-center gap-2 font-semibold text-amber-700">
            <TrendingUp className="h-4 w-4" />
            Vendor Counter Offer
          </div>
          <p className="text-sm text-foreground">
            The vendor has countered at{' '}
            <span className="font-bold">{fmtPrice(myOffer.counterPrice!)}</span>
            {myOffer.counterNote && <span> — &quot;{myOffer.counterNote}&quot;</span>}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Contact your conveyancer or the agent to respond.
          </p>
        </div>
      )}

      {/* Accepted banner */}
      {myOffer.status === 'accepted' && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="mb-1 font-semibold text-emerald-700">Your offer has been accepted!</div>
          <p className="text-sm text-foreground">
            The vendor accepted {fmtPrice(myOffer.price)}. Your conveyancer will be in touch to prepare contracts.
          </p>
          {dealId && (
            <Link
              href={`/deal/${dealId}`}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Open Gazump Shield
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      )}

      {/* Someone else's offer was accepted */}
      {someoneElseWon && (
        <div className="rounded-xl border border-muted-foreground/20 bg-muted/40 p-4">
          <div className="mb-1 flex items-center gap-2 font-semibold text-foreground">
            <Lock className="h-4 w-4" />
            Deal closed
          </div>
          <p className="text-sm text-muted-foreground">
            The vendor accepted another buyer&apos;s offer on this property. No further offers are being taken.
          </p>
        </div>
      )}

      {/* My offer */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Your offer</h3>
        <div className="max-w-sm">
          <OfferCard offer={{ ...myOffer, buyerAlias: 'Your offer' }} mode="agent" />
        </div>
      </div>

      {/* AI coaching */}
      {myOffer.status === 'active' && (
        <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <div className="mb-0.5 text-xs font-semibold text-primary">AI Coaching</div>
            <p className="text-sm text-foreground">{tip}</p>
          </div>
        </div>
      )}

      {/* Rival offers (anonymised) */}
      {rivals.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Competing offers ({rivals.length})
            <span className="ml-2 text-xs font-normal text-muted-foreground">— identities hidden</span>
          </h3>
          <div className="flex flex-col gap-3">
            {[...rivals]
              .sort((a, b) => b.credibilityScore - a.credibilityScore)
              .map((rival) => (
                <div key={rival.id} className="flex items-center gap-4 rounded-lg border border-border bg-card px-4 py-3">
                  <div className="w-16 text-sm font-medium text-muted-foreground">{rival.buyerAlias}</div>
                  <div className="text-base font-semibold tabular-nums text-foreground">
                    {rival.price.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })}
                  </div>
                  <div className="flex-1">
                    <CredibilityBar score={rival.credibilityScore} badges={[]} showBadges={false} size="sm" />
                  </div>
                  <div className={cn(
                    'text-xs font-medium',
                    rival.credibilityScore >= 70 ? 'text-emerald-600' : rival.credibilityScore >= 30 ? 'text-amber-600' : 'text-destructive'
                  )}>
                    {rival.credibilityScore}/100
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
