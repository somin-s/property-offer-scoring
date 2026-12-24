import { NextRequest, NextResponse } from 'next/server'
import { getListingById } from '@/lib/data/listings'
import { getOffersForListing, patchOffer } from '@/lib/data/offers'
import { rankOffers } from '@/lib/ai/offers'

// POST /api/offers/rank
// Body: { listingId: string }
// Ranks all active offers for the listing via AI, persists aiRank + aiRationale.
export async function POST(req: NextRequest) {
  let body: { listingId?: string } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.listingId) return NextResponse.json({ error: 'listingId required' }, { status: 400 })

  const listing = await getListingById(body.listingId)
  if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

  const offers = getOffersForListing(body.listingId)
  const { offers: ranked, recommendation } = await rankOffers(offers, listing.price)

  // Persist ranks back to store
  for (const o of ranked) {
    if (o.aiRank !== undefined) patchOffer(o.id, { aiRank: o.aiRank, aiRationale: o.aiRationale })
  }

  return NextResponse.json({ offers: ranked, recommendation })
}
