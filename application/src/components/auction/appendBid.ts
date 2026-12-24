import type { AuctionBid } from '@/lib/utils/types'

// Run inside the state updater so delayed bids include intervening buyer bids.
export function appendBid(
  seed: AuctionBid[],
  live: AuctionBid[],
  bid: Omit<AuctionBid, 'amount'>,
  increment: number,
): AuctionBid[] {
  const high = [...seed, ...live].reduce((max, entry) => Math.max(max, entry.amount), 0)
  return [...live, { ...bid, amount: high + increment }]
}
