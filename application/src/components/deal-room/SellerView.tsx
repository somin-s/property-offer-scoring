'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles, Loader2, Lock, ArrowRight } from 'lucide-react'
import OfferCard from './OfferCard'
import CounterPanel from './CounterPanel'
import type { Offer } from '@/lib/utils/types'

interface SellerViewProps {
  listingId: string
  listingPrice: number
  offers: Offer[]
  onOffersUpdated: (offers: Offer[]) => void
}

export default function SellerView({ listingId, listingPrice, offers, onOffersUpdated }: SellerViewProps) {
  const [recommendation, setRecommendation] = useState<string | null>(null)
  const [ranking, setRanking] = useState(false)
  const [counteringId, setCounteringId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [dealId, setDealId] = useState<string | null>(null)

  // Rank offers on first render if not yet ranked
  useEffect(() => {
    const needsRank = offers.some((o) => o.status === 'active' && o.aiRank === undefined)
    if (!needsRank || ranking) return
    void rankOffers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Rehydrate dealId after a page refresh — the accepted offer persists in the
  // offer store, but the dealId only lives in component state otherwise, so
  // the "Open Gazump Shield" link vanishes on reload. Look it up from the
  // deal store via listingId whenever we see an accepted offer without a dealId.
  useEffect(() => {
    const hasAccepted = offers.some((o) => o.status === 'accepted')
    if (!hasAccepted || dealId) return
    let cancelled = false
    void (async () => {
      const res = await fetch(`/api/deals?listing=${listingId}`)
      if (!res.ok || cancelled) return
      const deal: { id?: string } = await res.json().catch(() => ({}))
      if (deal.id && !cancelled) setDealId(deal.id)
    })()
    return () => { cancelled = true }
  }, [offers, dealId, listingId])

  async function rankOffers() {
    setRanking(true)
    try {
      const res = await fetch('/api/offers/rank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId }),
      })
      if (!res.ok) return
      const data: { offers: Offer[]; recommendation: string } = await res.json()
      setRecommendation(data.recommendation)
      onOffersUpdated(data.offers)
    } finally {
      setRanking(false)
    }
  }

  async function handleAction(offerId: string, action: 'accept' | 'decline') {
    setActionError(null)
    const res = await fetch(`/api/offers/${offerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: 'Action failed' }))
      setActionError(data.error ?? 'Action failed')
      const all = await fetch(`/api/offers?listing=${listingId}`)
      if (all.ok) onOffersUpdated(await all.json())
      return
    }
    if (action === 'accept') {
      const data = await res.json().catch(() => ({}))
      if (data.dealId) setDealId(data.dealId)
    }
    const all = await fetch(`/api/offers?listing=${listingId}`)
    if (all.ok) onOffersUpdated(await all.json())
  }

  async function handleCounter(offerId: string, counterPrice: number, counterNote: string) {
    const res = await fetch(`/api/offers/${offerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'counter', counterPrice, counterNote }),
    })
    if (!res.ok) return
    setCounteringId(null)
    const all = await fetch(`/api/offers?listing=${listingId}`)
    if (all.ok) onOffersUpdated(await all.json())
  }

  const active = offers.filter((o) => o.status === 'active')
  const inactive = offers.filter((o) => o.status !== 'active')
  const acceptedOffer = offers.find((o) => o.status === 'accepted')
  const dealLocked = Boolean(acceptedOffer)
  const topOffer = [...active].sort((a, b) => (a.aiRank ?? 99) - (b.aiRank ?? 99))[0]
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <div className="flex flex-col gap-6">
      {/* Summary bar */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-border bg-card px-5 py-4">
        <div>
          <div className="text-xs text-muted-foreground">Asking price</div>
          <div className="text-lg font-semibold text-foreground">{fmtPrice(listingPrice)}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Active offers</div>
          <div className="text-lg font-semibold text-foreground">{active.length}</div>
        </div>
        {topOffer && (
          <div>
            <div className="text-xs text-muted-foreground">Highest offer</div>
            <div className="text-lg font-semibold text-foreground">
              {fmtPrice(Math.max(...active.map((o) => o.price)))}
            </div>
          </div>
        )}
      </div>

      {/* Action error */}
      {actionError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {actionError}
        </div>
      )}

      {/* Deal-locked banner */}
      {dealLocked && acceptedOffer && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700">
            <Lock className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <div className="mb-0.5 text-sm font-semibold text-emerald-700">
              Deal locked — offer accepted
            </div>
            <p className="text-sm text-foreground">
              You accepted {acceptedOffer.buyerAlias}&apos;s offer at {fmtPrice(acceptedOffer.price)}.
            </p>
            {dealId && (
              <Link
                href={`/deal/${dealId}`}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Open Gazump Shield
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* AI recommendation */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <div className="mb-2 flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold text-foreground">AI Recommendation</span>
          {ranking && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        </div>
        {recommendation ? (
          <p className="text-sm leading-relaxed text-foreground">{recommendation}</p>
        ) : ranking ? (
          <p className="text-sm text-muted-foreground">Analysing offers…</p>
        ) : (
          <p className="text-sm text-muted-foreground">AI analysis will appear here.</p>
        )}
      </div>

      {/* Offer board */}
      {active.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No active offers yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...active]
            .sort((a, b) => (a.aiRank ?? 99) - (b.aiRank ?? 99))
            .map((offer) => (
              <div key={offer.id} className="flex flex-col gap-3">
                <OfferCard
                  offer={offer}
                  mode="seller"
                  isAIPick={offer.aiRank === 1}
                  dealLocked={dealLocked}
                  onAccept={() => handleAction(offer.id, 'accept')}
                  onCounter={() => setCounteringId(counteringId === offer.id ? null : offer.id)}
                  onDecline={() => handleAction(offer.id, 'decline')}
                />
                {counteringId === offer.id && (
                  <CounterPanel
                    offer={offer}
                    onSubmit={(price, note) => handleCounter(offer.id, price, note)}
                    onCancel={() => setCounteringId(null)}
                  />
                )}
              </div>
            ))}
        </div>
      )}

      {/* Inactive offers */}
      {inactive.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Resolved offers ({inactive.length})</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {inactive.map((offer) => (
              <OfferCard key={offer.id} offer={offer} mode="seller" />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
