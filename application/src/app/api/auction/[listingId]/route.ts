import { NextRequest, NextResponse } from 'next/server'
import { getAuction, seedAuction, addBid, patchAuctionStatus } from '@/lib/data/auctions'
import { getListingById } from '@/lib/data/listings'
import type { AuctionStatus } from '@/lib/utils/types'

type Params = { params: Promise<{ listingId: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { listingId } = await params
  const listing = await getListingById(listingId)
  if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

  const auction = getAuction(listingId) ?? seedAuction(listingId, listing.price)
  return NextResponse.json({ auction })
}

export async function POST(req: NextRequest, { params }: Params) {
  const { listingId } = await params
  const body = await req.json().catch(() => ({}))

  // Status update from agent
  if (body.status) {
    const updated = patchAuctionStatus(listingId, body.status as AuctionStatus)
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ auction: updated })
  }

  // Bid submission
  const { bidderId, bidderLabel, amount } = body
  if (!bidderId || !amount) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const auction = getAuction(listingId)
  if (!auction) return NextResponse.json({ error: 'Auction not found' }, { status: 404 })

  const bid = {
    id: `bid-${Date.now()}`,
    auctionId: auction.id,
    bidderId,
    bidderLabel: bidderLabel ?? bidderId,
    amount,
    timestamp: new Date().toISOString(),
  }

  const updated = addBid(listingId, bid)
  return NextResponse.json({ auction: updated, bid })
}
