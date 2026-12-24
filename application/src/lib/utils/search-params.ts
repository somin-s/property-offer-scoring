// Helper: convert URL search params to PropertyFilters and back

import type { PropertyFilters, Listing } from '@/lib/utils/types'
import { PRICE_RANGES } from './constants'

export function paramsToFilters(params: URLSearchParams | Record<string, string | undefined>): PropertyFilters {
  const get = (key: string): string | undefined => {
    if (params instanceof URLSearchParams) return params.get(key) ?? undefined
    return params[key]
  }

  const filters: PropertyFilters = {}

  const suburb = get('suburb')
  if (suburb) filters.suburb = suburb

  const propertyType = get('propertyType')
  if (propertyType) filters.propertyType = propertyType as Listing['propertyType']

  const bedsMin = get('bedsMin')
  if (bedsMin) filters.bedsMin = Number(bedsMin)

  const bathsMin = get('bathsMin')
  if (bathsMin) filters.bathsMin = Number(bathsMin)

  const priceRangeIdx = get('priceRangeIdx')
  if (priceRangeIdx) {
    const range = PRICE_RANGES[Number(priceRangeIdx)]
    if (range) {
      if (range.min !== undefined) filters.priceMin = range.min
      if (range.max !== undefined) filters.priceMax = range.max
    }
  }

  const q = get('q')
  if (q) filters.query = q

  return filters
}
