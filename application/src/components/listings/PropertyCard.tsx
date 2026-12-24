import Image from 'next/image'
import Link from 'next/link'
import { Bed, Bath, Car } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SUBURB_NAMES, type SuburbSlug } from '@/lib/utils/constants'
import type { Listing } from '@/lib/utils/types'

interface PropertyCardProps {
  listing: Listing
  priority?: boolean
}

export default function PropertyCard({ listing, priority = false }: PropertyCardProps) {
  const heroImage = listing.images[0]
  const suburbName = SUBURB_NAMES[listing.suburb as SuburbSlug] ?? listing.address.suburb

  return (
    <Link
      href={`/property/${listing.id}`}
      className="group block overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary/40 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={heroImage}
          alt={listing.address.street}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          unoptimized
        />
        <div className="absolute left-3 top-3">
          <Badge variant="secondary" className="bg-background/90 text-xs capitalize backdrop-blur">
            {listing.propertyType}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <span className="text-lg font-semibold text-foreground">{listing.priceDisplay}</span>
          <span className="text-xs text-muted-foreground">{suburbName}</span>
        </div>

        <h3 className="mb-3 line-clamp-1 text-sm font-medium text-foreground">
          {listing.address.street}
        </h3>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            {listing.beds}
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-4 w-4" />
            {listing.baths}
          </span>
          <span className="flex items-center gap-1">
            <Car className="h-4 w-4" />
            {listing.parking}
          </span>
          {listing.landSize && (
            <span className="ml-auto text-xs">
              {listing.landSize}m²
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
