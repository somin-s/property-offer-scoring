'use client'

import { useEffect, useState } from 'react'
import type { Campaign } from '@/lib/utils/types'
import CampaignShell from './CampaignShell'

interface CampaignLoaderProps {
  listingId: string
  listingAddress: string
}

export default function CampaignLoader({ listingId, listingAddress }: CampaignLoaderProps) {
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(`/api/campaign/${listingId}/analytics`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data) => setCampaign(data.campaign))
      .catch(() => setError(true))
  }, [listingId])

  if (error) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Campaign data unavailable.
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Loading campaign…
      </div>
    )
  }

  return <CampaignShell campaign={campaign} listingAddress={listingAddress} />
}
