import type { Auction, AuctionBid, AuctionStatus } from '@/lib/utils/types'
import { buildSeedAuction } from '@/data/seed-auction'

const store = new Map<string, Auction>()

export function seedAuction(listingId: string, listingPrice: number): Auction {
  const a = buildSeedAuction(listingId, listingPrice)
  store.set(listingId, a)
  return a
}

export function getAuction(listingId: string): Auction | undefined {
  return store.get(listingId)
}

export function addBid(listingId: string, bid: AuctionBid): Auction | undefined {
  const a = store.get(listingId)
  if (!a) return undefined
  const updated = { ...a, bids: [...a.bids, bid] }
  store.set(listingId, updated)
  return updated
}

export function patchAuctionStatus(listingId: string, status: AuctionStatus): Auction | undefined {
  const a = store.get(listingId)
  if (!a) return undefined
  const updated = { ...a, status }
  store.set(listingId, updated)
  return updated
}
