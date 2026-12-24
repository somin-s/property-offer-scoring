'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import BuyerDealView from './BuyerDealView'
import SellerDealView from './SellerDealView'
import ConveyancerView from './ConveyancerView'
import type { Deal } from '@/lib/utils/types'

type Role = 'buyer' | 'seller' | 'conveyancer'

const ROLE_TABS: { role: Role; label: string }[] = [
  { role: 'buyer', label: 'Buyer' },
  { role: 'seller', label: 'Seller' },
  { role: 'conveyancer', label: 'Conveyancer' },
]

interface DealShellProps {
  initialDeal: Deal
}

export default function DealShell({ initialDeal }: DealShellProps) {
  const [deal, setDeal] = useState<Deal>(initialDeal)
  const [role, setRole] = useState<Role>('buyer')

  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          href={`/property/${deal.listingId}/deal-room`}
          className="flex items-center gap-1 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Deal Room
        </Link>
        <span>/</span>
        <span className="text-foreground">Deal</span>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground">Gazump Shield</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Accepted at {fmtPrice(deal.agreedPrice)}
            <span className="ml-2 text-muted-foreground/60">·</span>
            <span className="ml-2">
              {deal.conditions.filter((c) => c.status === 'satisfied' || c.status === 'waived').length}/
              {deal.conditions.length} conditions cleared
            </span>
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
        {role === 'buyer' && 'You are the buyer. Monitor the shield countdown and track your conditions.'}
        {role === 'seller' && 'You are the vendor. Watch conditions clear before exchange.'}
        {role === 'conveyancer' && 'You are the conveyancer. Click any pending condition to update its status.'}
      </div>

      {/* Content */}
      {role === 'buyer' && <BuyerDealView deal={deal} onDealUpdated={setDeal} />}
      {role === 'seller' && <SellerDealView deal={deal} onDealUpdated={setDeal} />}
      {role === 'conveyancer' && <ConveyancerView deal={deal} onDealUpdated={setDeal} />}
    </div>
  )
}
