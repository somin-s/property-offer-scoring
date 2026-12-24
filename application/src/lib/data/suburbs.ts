// Data access layer — suburbs
// Currently reads from JSON seed files.
// Swap internals to Supabase later without touching any calling code.

import type { Suburb } from '@/lib/utils/types'

async function getSuburbsData(): Promise<Suburb[]> {
  const data = await import('@/data/suburbs.json')
  return data.default as unknown as Suburb[]
}

export async function getAllSuburbs(): Promise<Suburb[]> {
  return getSuburbsData()
}

export async function getSuburb(slug: string): Promise<Suburb | null> {
  const suburbs = await getSuburbsData()
  return suburbs.find((s) => s.slug === slug) ?? null
}
