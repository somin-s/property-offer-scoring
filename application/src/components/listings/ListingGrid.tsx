import PropertyCard from './PropertyCard'
import type { Listing } from '@/lib/utils/types'

interface ListingGridProps {
  listings: Listing[]
  emptyMessage?: string
  priorityCount?: number
}

export default function ListingGrid({
  listings,
  emptyMessage = "No properties match your search.",
  priorityCount = 3,
}: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing, i) => (
        <PropertyCard key={listing.id} listing={listing} priority={i < priorityCount} />
      ))}
    </div>
  )
}
