'use client'

import { useNow } from '@/lib/useNow'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, BarChart2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import DigestCard from './DigestCard'
import DemandFunnel from './DemandFunnel'
import FunnelTimeline from './FunnelTimeline'
import StrategyComparison from './StrategyComparison'
import AgentPerformance from './AgentPerformance'
import DemandBySuburb from './DemandBySuburb'
import type { Campaign } from '@/lib/utils/types'

type Role = 'seller' | 'agent'

const ROLE_TABS: { role: Role; label: string }[] = [
  { role: 'seller', label: 'Seller' },
  { role: 'agent',  label: 'Agent' },
]

const METHOD_LABELS: Record<string, string> = {
  'auction':        'Auction',
  'private-treaty': 'Private Treaty',
  'openn-style':    'Openn Negotiation',
}

interface CampaignShellProps {
  campaign: Campaign
  listingAddress: string
}

export default function CampaignShell({ campaign, listingAddress }: CampaignShellProps) {
  const [role, setRole] = useState<Role>('seller')
  const [digests, setDigests] = useState(campaign.digests)

  const now = useNow()
  const daysLive = Math.ceil(
    (now - new Date(campaign.launchedAt).getTime()) / (1000 * 60 * 60 * 24)
  )
  const weekNumber = digests.length + 1

  function handleNewDigest(text: string) {
    setDigests((prev) => [
      ...prev,
      {
        id: `digest-live-${Date.now()}`,
        weekOf: new Date().toISOString().split('T')[0],
        summary: text,
        generatedAt: new Date().toISOString(),
      },
    ])
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href={`/property/${campaign.listingId}`} className="flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to property
        </Link>
        <span>/</span>
        <span className="text-foreground">Seller Dashboard</span>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BarChart2 className="h-4 w-4" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground">Seller Dashboard</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {listingAddress}
            <span className="ml-2 text-muted-foreground/60">·</span>
            <span className="ml-2">{METHOD_LABELS[campaign.method]} · Day {daysLive} of campaign</span>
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

      {/* Role hint */}
      <div className="mb-6 rounded-lg border border-border bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Demo mode:</span>{' '}
        {role === 'seller' && 'You are the vendor. Review campaign performance, AI digest, and strategy options.'}
        {role === 'agent' && 'You are the selling agent. Same view as seller — adjust campaign settings and monitor results.'}
      </div>

      {/* Stat bar */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {[
          { label: 'Views',       value: campaign.funnel.views.toLocaleString() },
          { label: 'Saves',       value: campaign.funnel.saves.toLocaleString() },
          { label: 'Inspections', value: campaign.funnel.inspections.toLocaleString() },
          { label: 'Offers',      value: campaign.funnel.offers.toLocaleString() },
          { label: 'Conversion',  value: `${campaign.funnel.conversionRate}%` },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
            <div className="text-xs text-muted-foreground">{s.label}</div>
            <div className="text-xl font-bold text-foreground tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          <DigestCard
            listingId={campaign.listingId}
            digests={digests}
            weekNumber={weekNumber}
            onNewDigest={handleNewDigest}
          />

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Campaign Funnel</h3>
            <DemandFunnel funnel={campaign.funnel} />
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">28-Day Activity Trend</h3>
            <FunnelTimeline timeline={campaign.funnel.timeline} />
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Strategy Comparison</h3>
            <StrategyComparison options={campaign.strategyOptions} />
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Agent Performance</h3>
            <AgentPerformance stats={campaign.agentStats} />
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Buyer Demand by Suburb</h3>
            <p className="mb-4 text-xs text-muted-foreground">Where interested buyers are searching from</p>
            <DemandBySuburb demand={campaign.demandBySuburb} />
          </div>

          {role === 'agent' && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
              <h3 className="mb-2 text-sm font-semibold text-amber-700">Campaign Settings</h3>
              <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
                <li className="flex justify-between"><span>Method</span><span className="font-medium text-foreground">{METHOD_LABELS[campaign.method]}</span></li>
                <li className="flex justify-between"><span>Launch date</span><span className="font-medium text-foreground">{new Date(campaign.launchedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}</span></li>
                <li className="flex justify-between"><span>Days live</span><span className="font-medium text-foreground">{daysLive}</span></li>
              </ul>
              <p className="mt-3 text-[10px] text-muted-foreground italic">Repricing, rescheduling, and photo management available in full product.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
