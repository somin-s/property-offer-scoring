import { NextRequest, NextResponse } from 'next/server'
import { parseNLQuery } from '@/lib/ai/search-parser'
import { searchProperties } from '@/lib/data/listings'
import type { PropertyFilters } from '@/lib/utils/types'

// NL search parse endpoint.
// POST { query: string, overrides?: PropertyFilters }
//  → { filters: PropertyFilters, listings, total }
//
// The caller gets both the parsed filters (for transparency UI) and the
// filtered results in a single round trip.
export async function POST(req: NextRequest) {
  let body: { query?: string; overrides?: PropertyFilters } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const query = (body.query ?? '').trim()
  if (!query) {
    return NextResponse.json({ error: 'query is required' }, { status: 400 })
  }

  let parsed: PropertyFilters
  try {
    parsed = await parseNLQuery(query)
  } catch (err) {
    // If the LLM is down, gracefully fall back to raw query.
    console.error('[api/search] parseNLQuery failed:', err)
    parsed = { query }
  }

  // Caller-supplied overrides take precedence (e.g. the sidebar filter state).
  const filters: PropertyFilters = { ...parsed, ...(body.overrides ?? {}), query }
  const { listings, total } = await searchProperties(filters)

  return NextResponse.json({ filters, listings, total })
}
