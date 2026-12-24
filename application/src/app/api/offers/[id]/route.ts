import { NextRequest, NextResponse } from 'next/server'
import { getOffer, patchOffer, acceptOffer, isListingLocked } from '@/lib/data/offers'
import { createDeal } from '@/lib/data/deals'

// PATCH /api/offers/[id]
// Body: { action: 'accept' | 'decline' | 'withdraw' | 'counter', counterPrice?, counterNote? }
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const offer = getOffer(id)
  if (!offer) return NextResponse.json({ error: 'Offer not found' }, { status: 404 })

  let body: { action: string; counterPrice?: number; counterNote?: string } = { action: '' }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const now = new Date().toISOString()

  switch (body.action) {
    case 'accept': {
      if (isListingLocked(offer.listingId)) {
        return NextResponse.json(
          { error: 'This listing already has an accepted offer. Only one offer can be accepted per deal.' },
          { status: 409 },
        )
      }
      const updated = acceptOffer(id)
      if (!updated) return NextResponse.json({ error: 'Failed' }, { status: 500 })
      const deal = createDeal(id, offer.listingId, offer.price, offer.buyerId)
      return NextResponse.json({ offer: updated, dealId: deal.id })
    }
    case 'decline': {
      const updated = patchOffer(id, { status: 'declined' }, { type: 'declined', at: now, by: 'seller' })
      return updated ? NextResponse.json(updated) : NextResponse.json({ error: 'Failed' }, { status: 500 })
    }
    case 'withdraw': {
      const updated = patchOffer(id, { status: 'withdrawn' }, { type: 'withdrawn', at: now, by: 'buyer' })
      return updated ? NextResponse.json(updated) : NextResponse.json({ error: 'Failed' }, { status: 500 })
    }
    case 'counter': {
      if (!body.counterPrice) return NextResponse.json({ error: 'counterPrice required' }, { status: 400 })
      const updated = patchOffer(
        id,
        { status: 'countered', counterPrice: body.counterPrice, counterNote: body.counterNote },
        { type: 'countered', at: now, by: 'seller', amount: body.counterPrice, note: body.counterNote }
      )
      return updated ? NextResponse.json(updated) : NextResponse.json({ error: 'Failed' }, { status: 500 })
    }
    default:
      return NextResponse.json({ error: `Unknown action: ${body.action}` }, { status: 400 })
  }
}
