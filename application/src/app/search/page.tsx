import { Sparkles } from 'lucide-react'
import NLSearchInput from '@/components/search/NLSearchInput'
import FilterSidebar from '@/components/search/FilterSidebar'
import ListingGrid from '@/components/listings/ListingGrid'
import { searchProperties } from '@/lib/data/listings'
import { parseNLQuery } from '@/lib/ai/search-parser'
import { paramsToFilters } from '@/lib/utils/search-params'
import { SUBURB_NAMES, type SuburbSlug } from '@/lib/utils/constants'
import type { PropertyFilters } from '@/lib/utils/types'

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  // Coerce all values to string for URLSearchParams parsing
  const paramRecord: Record<string, string | undefined> = {}
  for (const [k, v] of Object.entries(params)) {
    paramRecord[k] = Array.isArray(v) ? v[0] : v
  }

  const paramFilters = paramsToFilters(paramRecord)
  const query = paramFilters.query

  // If there is a natural-language query, parse it via the LLM and merge.
  // URL-level filters (sidebar) take precedence over the parsed filters.
  let filters: PropertyFilters = paramFilters
  if (query) {
    try {
      const parsed = await parseNLQuery(query)
      filters = { ...parsed, ...paramFilters, query }
    } catch (err) {
      console.error('[search] parseNLQuery failed:', err)
    }
  }

  const { listings, total } = await searchProperties(filters)
  const activeFilterLabels = getActiveFilterLabels(filters)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Top NL search */}
      <div className="mx-auto mb-8 max-w-3xl">
        <NLSearchInput size="default" initialValue={query ?? ''} />
      </div>

      {/* NL query banner — transparency */}
      {query && (
        <div className="mb-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <div className="mb-1 font-medium text-foreground">
                Searching for: &ldquo;{query}&rdquo;
              </div>
              <div className="text-muted-foreground">
                {activeFilterLabels.length > 0
                  ? `Interpreted as: ${activeFilterLabels.join(' · ')}`
                  : 'No specific filters extracted — showing all listings that match.'}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <div>
          <FilterSidebar />
        </div>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-baseline justify-between">
            <h1 className="text-xl font-semibold text-foreground">
              {total} {total === 1 ? 'property' : 'properties'}
            </h1>
            {activeFilterLabels.length > 0 && (
              <div className="text-sm text-muted-foreground">
                {activeFilterLabels.join(' · ')}
              </div>
            )}
          </div>

          <ListingGrid
            listings={listings}
            emptyMessage="No properties match your filters. Try widening your search."
          />
        </div>
      </div>
    </div>
  )
}

function getActiveFilterLabels(filters: ReturnType<typeof paramsToFilters>): string[] {
  const labels: string[] = []
  if (filters.suburb) labels.push(SUBURB_NAMES[filters.suburb as SuburbSlug] ?? filters.suburb)
  if (filters.propertyType) labels.push(filters.propertyType)
  if (filters.bedsMin) labels.push(`${filters.bedsMin}+ beds`)
  if (filters.priceMax) labels.push(`Under $${(filters.priceMax / 1000000).toFixed(1)}M`)
  else if (filters.priceMin) labels.push(`Over $${(filters.priceMin / 1000000).toFixed(1)}M`)
  return labels
}
