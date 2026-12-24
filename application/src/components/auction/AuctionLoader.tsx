'use client'

import { useEffect, useState } from 'react'
import type { Auction } from '@/lib/utils/types'
import AuctionConsole from './AuctionConsole'

interface AuctionLoaderProps {
  listingId: string
  listingAddress: string
  listingPrice: number
}

export default function AuctionLoader({ listingId, listingAddress, listingPrice }: AuctionLoaderProps) {
  const [auction, setAuction] = useState<Auction | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(`/api/auction/${listingId}`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data) => setAuction(data.auction))
      .catch(() => setError(true))
  }, [listingId])

  if (error) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Auction data unavailable.
      </div>
    )
  }

  if (!auction) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Loading auction…
      </div>
    )
  }

  return (
    <AuctionConsole
      auction={auction}
      listingAddress={listingAddress}
      listingPrice={listingPrice}
    />
  )
}
