// Data access layer — listings
// Currently reads from JSON seed files.
// Swap internals to Supabase later without touching any calling code.

import type { Listing, PropertyFilters, SearchResult } from '@/lib/utils/types'

async function getListingsData(): Promise<Listing[]> {
  const data = await import('@/data/listings.json')
  return data.default as unknown as Listing[]
}

export async function getListings(): Promise<Listing[]> {
  return getListingsData()
}

export async function getListingById(id: string): Promise<Listing | null> {
  const listings = await getListingsData()
  return listings.find((l) => l.id === id) ?? null
}

export async function getListingBySlug(slug: string): Promise<Listing | null> {
  const listings = await getListingsData()
  return listings.find((l) => l.slug === slug) ?? null
}

export async function searchProperties(filters: PropertyFilters): Promise<SearchResult> {
  const listings = await getListingsData()

  const results = listings.filter((listing) => {
    if (filters.suburb && listing.suburb !== filters.suburb) return false
    if (filters.propertyType && listing.propertyType !== filters.propertyType) return false
    if (filters.bedsMin && listing.beds < filters.bedsMin) return false
    if (filters.bedsMax && listing.beds > filters.bedsMax) return false
    if (filters.bathsMin && listing.baths < filters.bathsMin) return false
    if (filters.priceMin && listing.price < filters.priceMin) return false
    if (filters.priceMax && listing.price > filters.priceMax) return false
    return true
  })

  return {
    listings: results,
    total: results.length,
    filters,
  }
}
