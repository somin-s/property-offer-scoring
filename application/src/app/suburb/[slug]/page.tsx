import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getSuburb, getAllSuburbs } from '@/lib/data/suburbs'
import { getListings } from '@/lib/data/listings'
import SuburbTabs from '@/components/suburb/SuburbTabs'
import ListingGrid from '@/components/listings/ListingGrid'

export async function generateStaticParams() {
  const suburbs = await getAllSuburbs()
  return suburbs.map((s) => ({ slug: s.slug }))
}

export default async function SuburbPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [suburb, allListings] = await Promise.all([getSuburb(slug), getListings()])
  if (!suburb) notFound()

  const suburbListings = allListings.filter((l) => l.suburb === slug).slice(0, 3)

  const floodBadgeVariant =
    suburb.floodRisk.level === 'low'
      ? 'secondary'
      : suburb.floodRisk.level === 'medium'
        ? 'outline'
        : 'destructive'

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/search" className="hover:text-foreground">Search</Link>
        <span>/</span>
        <span className="text-foreground">{suburb.name}</span>
      </div>

      {/* Hero */}
      <div className="relative mb-8 h-64 overflow-hidden rounded-xl bg-muted md:h-80">
        {suburb.heroImage && (
          <Image
            src={suburb.heroImage}
            alt={suburb.name}
            fill
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
            unoptimized
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6">
          <div className="mb-1 flex items-center gap-2 text-sm text-white/80">
            <MapPin className="h-4 w-4" />
            {suburb.region} · {suburb.postcode}
          </div>
          <h1 className="text-3xl font-bold text-white md:text-4xl">{suburb.name}</h1>
        </div>
      </div>

      {/* Quick stats bar */}
      <div className="mb-8 grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-4">
        <StatPill label="Median price" value={`$${(suburb.stats.medianPrice / 1_000_000).toFixed(2)}M`} />
        <StatPill label="Gross yield" value={`${suburb.stats.grossYield.toFixed(1)}%`} />
        <StatPill label="Liveability" value={`${suburb.stats.liveabilityScore}/100`} />
        <div>
          <div className="text-xs text-muted-foreground">Flood risk</div>
          <div className="mt-1">
            <Badge variant={floodBadgeVariant} className="capitalize">
              {suburb.floodRisk.level}
            </Badge>
          </div>
        </div>
      </div>

      {/* Tabbed content */}
      <SuburbTabs suburb={suburb} />

      {/* Listings in suburb */}
      {suburbListings.length > 0 && (
        <>
          <Separator className="my-10" />
          <div>
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Properties in {suburb.name}
            </h2>
            <ListingGrid listings={suburbListings} priorityCount={0} />
            <div className="mt-4 text-center">
              <Link
                href={`/search?suburb=${slug}`}
                className="text-sm text-primary hover:underline"
              >
                View all listings in {suburb.name} →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold text-foreground">{value}</div>
    </div>
  )
}
