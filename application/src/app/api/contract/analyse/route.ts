import { NextRequest, NextResponse } from 'next/server'
import { buildSeedContractReview, SEED_CONTRACT_TEXT } from '@/data/seed-contract'
import { saveContractReview } from '@/lib/data/contracts'

// POST /api/contract/analyse
//
// Accepts either:
//   application/json { listingId: string, demo: true }
//   multipart/form-data  { file: File, listingId: string }
//
// In both cases returns the seed ContractReview (demo mode).
// Production: replace with real PDF extraction (pdf-parse) + LLM analysis.
export async function POST(req: NextRequest) {
  let listingId: string | null = null

  const contentType = req.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    try {
      const body = await req.json()
      listingId = body.listingId ?? null
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }
  } else if (contentType.includes('multipart/form-data')) {
    try {
      const form = await req.formData()
      listingId = form.get('listingId') as string | null
      // Real PDF parsing would happen here (e.g. pdf-parse over form.get('file'))
    } catch {
      return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
    }
  } else {
    return NextResponse.json({ error: 'Unsupported content type' }, { status: 415 })
  }

  if (!listingId) {
    return NextResponse.json({ error: 'listingId is required' }, { status: 400 })
  }

  const review = buildSeedContractReview(listingId)
  saveContractReview(review, SEED_CONTRACT_TEXT)

  return NextResponse.json(review)
}
