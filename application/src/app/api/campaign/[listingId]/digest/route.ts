import { NextRequest, NextResponse } from 'next/server'
import { getCampaign, seedCampaign, addDigest } from '@/lib/data/campaigns'
import { generateDigestStream } from '@/lib/ai/campaign'
import { getListingById } from '@/lib/data/listings'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) {
  const { listingId } = await params
  const listing = await getListingById(listingId)
  if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

  const campaign = getCampaign(listingId) ?? seedCampaign(listingId, listing.price)
  const weekNumber = campaign.digests.length + 1

  try {
    const stream = await generateDigestStream(campaign, listing.price, weekNumber)
    const encoder = new TextEncoder()

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        let fullText = ''
        const reader = stream.getReader()
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            fullText += value
            controller.enqueue(encoder.encode(value))
          }
        } finally {
          reader.releaseLock()
        }

        if (fullText) {
          const rec = fullText.match(/Recommendation[:\s]+(.+)/i)?.[1]?.trim()
          addDigest(listingId, {
            id: `digest-w${weekNumber}-${Date.now()}`,
            weekOf: new Date().toISOString().split('T')[0],
            summary: fullText,
            recommendation: rec,
            generatedAt: new Date().toISOString(),
          })
        }
        controller.close()
      },
    })

    return new Response(readable, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch {
    return NextResponse.json({ error: 'AI unavailable' }, { status: 503 })
  }
}
