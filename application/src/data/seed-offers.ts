import type { Offer } from '@/lib/utils/types'

// Seed 3 anonymous buyer offers per listing for the demo.
// Prices are computed as a percentage of the listing price.
export function buildSeedOffers(listingId: string, listingPrice: number): Offer[] {
  const now = new Date()
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString()
  const round5k = (n: number) => Math.round(n / 5_000) * 5_000

  return [
    {
      id: `seed-${listingId}-b2`,
      listingId,
      buyerId: 'seeded-buyer-2',
      buyerAlias: 'Buyer 2',
      price: round5k(listingPrice * 0.958),   // ~96% of ask
      depositPct: 10,
      settlementDays: 42,
      conditions: [],
      status: 'active',
      credibilityScore: 80,
      badges: [
        { type: 'finance-ready', verifiedAt: hoursAgo(24), verifier: 'Commonwealth Bank' },
        { type: 'deposit-proof', verifiedAt: hoursAgo(18), verifier: 'Verified by Whitetail' },
        { type: 'inspection-attended', verifiedAt: hoursAgo(48), verifier: 'Whitetail Platform' },
      ],
      createdAt: hoursAgo(6),
      history: [{ type: 'submitted', at: hoursAgo(6), by: 'buyer' }],
    },
    {
      id: `seed-${listingId}-b3`,
      listingId,
      buyerId: 'seeded-buyer-3',
      buyerAlias: 'Buyer 3',
      price: round5k(listingPrice * 0.979),   // ~98% of ask — highest price, lowest credibility
      depositPct: 10,
      settlementDays: 60,
      conditions: [{ type: 'finance', deadlineDays: 14, note: 'Subject to finance approval' }],
      status: 'active',
      credibilityScore: 30,
      badges: [
        { type: 'finance-ready', verifiedAt: hoursAgo(12), verifier: 'Westpac' },
      ],
      createdAt: hoursAgo(3),
      history: [{ type: 'submitted', at: hoursAgo(3), by: 'buyer' }],
    },
    {
      id: `seed-${listingId}-b4`,
      listingId,
      buyerId: 'seeded-buyer-4',
      buyerAlias: 'Buyer 4',
      price: round5k(listingPrice * 0.937),   // ~94% of ask — lowest price, highest credibility
      depositPct: 20,
      settlementDays: 42,
      conditions: [],
      status: 'active',
      credibilityScore: 100,
      badges: [
        { type: 'finance-ready', verifiedAt: hoursAgo(36), verifier: 'ANZ Bank' },
        { type: 'deposit-proof', verifiedAt: hoursAgo(30), verifier: 'Verified by Whitetail' },
        { type: 'contract-reviewed', verifiedAt: hoursAgo(24), verifier: 'Whitetail Platform' },
        { type: 'inspection-attended', verifiedAt: hoursAgo(48), verifier: 'Whitetail Platform' },
      ],
      createdAt: hoursAgo(9),
      history: [{ type: 'submitted', at: hoursAgo(9), by: 'buyer' }],
    },
  ]
}
