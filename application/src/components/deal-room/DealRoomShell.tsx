'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import BuyerView from './BuyerView'
import SellerView from './SellerView'
import AgentView from './AgentView'
import type { Offer } from '@/lib/utils/types'

type Role = 'buyer' | 'seller' | 'agent'

const ROLE_TABS: { role: Role; label: string }[] = [
  { role: 'buyer', label: 'Buyer' },
  { role: 'seller', label: 'Seller' },
  { role: 'agent', label: 'Agent' },
]

interface DealRoomShellProps {
  listingId: string
  listingAddress: string
  listingPrice: number
}

export default function DealRoomShell({ listingId, listingAddress, listingPrice }: DealRoomShellProps) {
  const [role, setRole] = useState<Role>('buyer')
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)

  // Initial load
  useEffect(() => {
    let active = true
    fetch(`/api/offers?listing=${listingId}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Offer[]) => { if (active) { setOffers(data); setLoading(false) } })
    return () => { active = false }
  }, [listingId])

  // Manual refresh called by child components on state changes
  const fetchOffers = useCallback(async () => {
    const res = await fetch(`/api/offers?listing=${listingId}`)
    if (res.ok) setOffers(await res.json())
  }, [listingId])

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href={`/property/${listingId}`} className="flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to property
        </Link>
        <span>/</span>
        <span className="text-foreground">Deal Room</span>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-4 w-4" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground">Deal Room</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {listingAddress}
            {offers.length > 0 && (
              <span className="ml-2 font-medium text-foreground">
                · {offers.filter((o) => o.status === 'active').length} active offer{offers.filter((o) => o.status === 'active').length !== 1 ? 's' : ''}
              </span>
            )}
          </p>
        </div>

        {/* Role switcher */}
        <div className="flex overflow-hidden rounded-lg border border-border bg-muted/30">
          {ROLE_TABS.map(({ role: r, label }) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={cn(
                'px-4 py-2 text-sm font-medium transition-colors',
                role === r
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Role hint */}
      <div className="mb-6 rounded-lg border border-border bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Demo mode:</span>{' '}
        {role === 'buyer' && 'You are viewing as a prospective buyer. Submit your offer to see how you rank.'}
        {role === 'seller' && 'You are viewing as the vendor. See all offers ranked by AI — accept, counter, or decline.'}
        {role === 'agent' && 'You are viewing as the selling agent. Monitor activity and manage the process.'}
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 text-center text-sm text-muted-foreground">Loading deal room…</div>
      ) : (
        <>
          {role === 'buyer' && (
            <BuyerView
              listingId={listingId}
              listingPrice={listingPrice}
              offers={offers}
              onRefresh={fetchOffers}
            />
          )}
          {role === 'seller' && (
            <SellerView
              listingId={listingId}
              listingPrice={listingPrice}
              offers={offers}
              onOffersUpdated={setOffers}
            />
          )}
          {role === 'agent' && <AgentView offers={offers} />}
        </>
      )}
    </div>
  )
}
