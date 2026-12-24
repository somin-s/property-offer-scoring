import { NextRequest, NextResponse } from 'next/server'
import { seedCampaign, getCampaign } from '@/lib/data/campaigns'
import { getListingById } from '@/lib/data/listings'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) {
  const { listingId } = await params
  const listing = await getListingById(listingId)
  if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

  const campaign = getCampaign(listingId) ?? seedCampaign(listingId, listing.price)
  return NextResponse.json({ campaign })
}
