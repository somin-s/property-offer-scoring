import { NextRequest, NextResponse } from 'next/server'
import { createDeal, getDealByListing } from '@/lib/data/deals'

// GET /api/deals?listing=[id]
// Returns the existing deal for a listing (if any), or 404.
// Used by the Deal Room to restore the "Open Gazump Shield" link after a page refresh.
export async function GET(req: NextRequest) {
  const listingId = req.nextUrl.searchParams.get('listing')
  if (!listingId) return NextResponse.json({ error: 'listing param required' }, { status: 400 })

  const deal = getDealByListing(listingId)
  if (!deal) return NextResponse.json({ error: 'No deal for listing' }, { status: 404 })
  return NextResponse.json(deal)
}

export async function POST(req: NextRequest) {
  let body: { offerId: string; listingId: string; agreedPrice: number; buyerId: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { offerId, listingId, agreedPrice, buyerId } = body
  if (!offerId || !listingId || !agreedPrice || !buyerId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const deal = createDeal(offerId, listingId, agreedPrice, buyerId)
  return NextResponse.json(deal)
}
