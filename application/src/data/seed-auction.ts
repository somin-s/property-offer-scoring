import type { Auction, AuctionBid } from '@/lib/utils/types'

export function buildSeedAuction(listingId: string, listingPrice: number): Auction {
  const now = new Date()
  const startsAt = new Date(now.getTime() - 45 * 60 * 1000) // started 45 min ago

  function bidAt(offsetMinutes: number): string {
    return new Date(startsAt.getTime() + offsetMinutes * 60 * 1000).toISOString()
  }

  // Calibrate all amounts from listing price
  const base = Math.round((listingPrice * 0.727) / 5000) * 5000
  const reserve = Math.round((listingPrice * 0.836) / 10000) * 10000
  const suggestedMax = Math.round((listingPrice * 0.921) / 10000) * 10000
  const buyerBudget = Math.round((listingPrice * 1.03) / 10000) * 10000

  const auctionId = `auction-${listingId}`

  const bids: AuctionBid[] = [
    { id: 'b01', auctionId, bidderId: 'bidder-a', bidderLabel: 'Bidder A', amount: base,          timestamp: bidAt(2)  },
    { id: 'b02', auctionId, bidderId: 'bidder-b', bidderLabel: 'Bidder B', amount: base + 25000,  timestamp: bidAt(5)  },
    { id: 'b03', auctionId, bidderId: 'bidder-a', bidderLabel: 'Bidder A', amount: base + 55000,  timestamp: bidAt(8)  },
    { id: 'b04', auctionId, bidderId: 'bidder-b', bidderLabel: 'Bidder B', amount: base + 80000,  timestamp: bidAt(12) },
    { id: 'b05', auctionId, bidderId: 'bidder-c', bidderLabel: 'Bidder C', amount: base + 85000,  timestamp: bidAt(13), suspicious: true },
    { id: 'b06', auctionId, bidderId: 'bidder-a', bidderLabel: 'Bidder A', amount: base + 110000, timestamp: bidAt(16) },
    { id: 'b07', auctionId, bidderId: 'bidder-c', bidderLabel: 'Bidder C', amount: base + 115000, timestamp: bidAt(17), suspicious: true },
    { id: 'b08', auctionId, bidderId: 'bidder-b', bidderLabel: 'Bidder B', amount: base + 140000, timestamp: bidAt(20) },
    { id: 'b09', auctionId, bidderId: 'bidder-a', bidderLabel: 'Bidder A', amount: base + 160000, timestamp: bidAt(24) },
    { id: 'b10', auctionId, bidderId: 'bidder-b', bidderLabel: 'Bidder B', amount: base + 185000, timestamp: bidAt(28) }, // → reserve met
    { id: 'b11', auctionId, bidderId: 'bidder-a', bidderLabel: 'Bidder A', amount: base + 205000, timestamp: bidAt(33) },
    { id: 'b12', auctionId, bidderId: 'bidder-b', bidderLabel: 'Bidder B', amount: base + 220000, timestamp: bidAt(38) },
  ]

  return {
    id: auctionId,
    listingId,
    startsAt: startsAt.toISOString(),
    reserve,
    reserveDisclosedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'live',
    bids,
    registeredBidders: 7,
    suggestedMax,
    buyerBudget,
    clearanceRateSuburb: 72,
    clearanceRatePriceBand: 68,
    recentComps: [
      { address: '10 Sample Street',     suburb: 'Surry Hills',   soldPrice: Math.round((listingPrice * 0.885) / 5000) * 5000, soldDate: daysAgo(18), beds: 3, distanceKm: 0.2 },
      { address: '10 Sample Street',    suburb: 'Surry Hills',   soldPrice: Math.round((listingPrice * 0.915) / 5000) * 5000, soldDate: daysAgo(31), beds: 3, distanceKm: 0.4 },
      { address: '10 Sample Street',   suburb: 'Darlinghurst',  soldPrice: Math.round((listingPrice * 0.836) / 5000) * 5000, soldDate: daysAgo(45), beds: 3, distanceKm: 0.8 },
    ],
  }
}

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
}
