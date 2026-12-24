import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Bed, Bath, Car, Ruler, MapPin, Phone, Mail, ArrowRight, Sparkles, FileText, Users, BarChart2, Gavel } from 'lucide-react'
import PropertyGallery from '@/components/listings/PropertyGallery'
import ListingGrid from '@/components/listings/ListingGrid'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { getListingById, getListings } from '@/lib/data/listings'
import { getAgentById } from '@/lib/data/agents'
import { getSuburb } from '@/lib/data/suburbs'
import { SUBURB_NAMES, type SuburbSlug } from '@/lib/utils/constants'
import JourneyTracker from '@/components/journey/JourneyTracker'

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function PropertyDetailPage({ params }: PropertyDetailPageProps) {
  const { id } = await params

  const listing = await getListingById(id)
  if (!listing) notFound()

  const [agent, suburb, allListings] = await Promise.all([
    getAgentById(listing.agentId),
    getSuburb(listing.suburb),
    getListings(),
  ])

  const similar = allListings
    .filter((l) => l.suburb === listing.suburb && l.id !== listing.id)
    .slice(0, 3)

  const suburbName = SUBURB_NAMES[listing.suburb as SuburbSlug] ?? listing.address.suburb

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <JourneyTracker action="viewed-listing" />
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/search" className="hover:text-foreground">Search</Link>
        <span>/</span>
        <Link href={`/search?suburb=${listing.suburb}`} className="hover:text-foreground">
          {suburbName}
        </Link>
        <span>/</span>
        <span className="text-foreground">{listing.address.street}</span>
      </div>

      {/* Gallery */}
      <div className="mb-8">
        <PropertyGallery images={listing.images} alt={listing.address.street} />
      </div>

      {/* Main grid: content + agent */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          {/* Title row */}
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {suburbName}, {listing.address.state} {listing.address.postcode}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              {listing.address.street}
            </h1>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-primary md:text-4xl">
                {listing.priceDisplay}
              </span>
              <Badge variant="secondary" className="capitalize">{listing.propertyType}</Badge>
            </div>
          </div>

          {/* Specs row */}
          <div className="mb-8 grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-4">
            <Spec icon={<Bed className="h-5 w-5" />} value={listing.beds} label="Bedrooms" />
            <Spec icon={<Bath className="h-5 w-5" />} value={listing.baths} label="Bathrooms" />
            <Spec icon={<Car className="h-5 w-5" />} value={listing.parking} label="Parking" />
            {listing.landSize ? (
              <Spec icon={<Ruler className="h-5 w-5" />} value={`${listing.landSize}m²`} label="Land size" />
            ) : (
              <Spec icon={<Ruler className="h-5 w-5" />} value="—" label="Land size" />
            )}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-foreground">About this property</h2>
            <p className="text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
              {listing.description}
            </p>
          </div>

          {/* Features */}
          {listing.features.length > 0 && (
            <div className="mb-8">
              <h2 className="mb-3 text-lg font-semibold text-foreground">Features</h2>
              <div className="flex flex-wrap gap-2">
                {listing.features.map((feature) => (
                  <Badge key={feature} variant="outline" className="capitalize">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Separator className="my-8" />

          {/* Suburb co-pilot prompt */}
          {suburb && (
            <div className="mb-8 overflow-hidden rounded-lg border border-primary/20 bg-primary/5">
              <div className="relative h-40 w-full bg-muted">
                {suburb.heroImage && (
                  <Image
                    src={suburb.heroImage}
                    alt={suburb.name}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="object-cover"
                    unoptimized
                  />
                )}
              </div>
              <div className="flex items-start gap-3 p-5">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="flex-1">
                  <div className="mb-1 font-medium text-foreground">
                    Thinking about {suburb.name}?
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Median ${(suburb.stats.medianPrice / 1000000).toFixed(2)}M
                    {' · '}
                    {suburb.stats.grossYield.toFixed(1)}% yield
                    {' · '}
                    Liveability {suburb.stats.liveabilityScore}/100
                  </p>
                </div>
                <Link href={`/suburb/${suburb.slug}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  Suburb report
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* Similar listings */}
          {similar.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-foreground">
                More in {suburbName}
              </h2>
              <ListingGrid listings={similar} priorityCount={0} />
            </div>
          )}
        </div>

        {/* Sticky agent card */}
        {agent && (
          <aside>
            <div className="sticky top-20 rounded-lg border border-border bg-card p-5">
              <div className="mb-4 flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={agent.photo} alt={agent.name} />
                  <AvatarFallback>{agent.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="truncate font-semibold text-foreground">{agent.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{agent.agency}</div>
                </div>
              </div>

              <p className="mb-4 text-sm text-muted-foreground">{agent.bio}</p>

              <div className="flex flex-col gap-2">
                <Button className="w-full gap-2">
                  <Phone className="h-4 w-4" />
                  {agent.phone}
                </Button>
                <Button variant="outline" className="w-full gap-2">
                  <Mail className="h-4 w-4" />
                  Email agent
                </Button>
                <Link
                  href={`/property/${listing.id}/contract`}
                  className={buttonVariants({ variant: 'outline', className: 'w-full gap-2' })}
                >
                  <FileText className="h-4 w-4" />
                  Review Contract with AI
                </Link>
                <Link
                  href={`/property/${listing.id}/deal-room`}
                  className={buttonVariants({ variant: 'outline', className: 'w-full gap-2' })}
                >
                  <Users className="h-4 w-4" />
                  View Deal Room
                </Link>
                <Link
                  href={`/seller/${listing.id}`}
                  className={buttonVariants({ variant: 'outline', className: 'w-full gap-2' })}
                >
                  <BarChart2 className="h-4 w-4" />
                  Seller Dashboard
                </Link>
                <Link
                  href={`/property/${listing.id}/auction`}
                  className={buttonVariants({ variant: 'outline', className: 'w-full gap-2' })}
                >
                  <Gavel className="h-4 w-4" />
                  Auction Console
                </Link>
              </div>

              <Separator className="my-5" />

              <div className="text-xs text-muted-foreground">
                Listed {new Date(listing.listedDate).toLocaleDateString('en-AU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

function Spec({ icon, value, label }: { icon: React.ReactNode; value: string | number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <div className="text-lg font-semibold text-foreground">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  )
}
