import Link from 'next/link'
import Image from 'next/image'
import { Suspense } from 'react'
import { ArrowRight, Sparkles, Mic, Map } from 'lucide-react'
import NLSearchInput from '@/components/search/NLSearchInput'
import SearchBar from '@/components/search/SearchBar'
import ListingGrid from '@/components/listings/ListingGrid'
import { buttonVariants } from '@/components/ui/button'
import { getListings } from '@/lib/data/listings'
import { getAllSuburbs } from '@/lib/data/suburbs'

export default async function HomePage() {
  const [listings, suburbs] = await Promise.all([getListings(), getAllSuburbs()])
  const featured = listings.slice(0, 6)

  return (
    <div className="flex flex-col">
      {/* Hero section — AI-forward */}
      <section className="relative overflow-hidden border-b border-border bg-secondary">
        <div className="mx-auto max-w-5xl px-4 py-20 text-center md:px-6 md:py-32">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="h-3 w-3 text-primary" />
            AI-powered property search
          </div>

          <h1 className="mx-auto max-w-3xl text-balance font-heading text-5xl font-semibold leading-[1.1] text-foreground md:text-7xl">
            Search properties by talking naturally
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground md:text-lg">
            Tell us about your dream home. We understand intent, surface the right suburb insights,
            and guide you all the way to settlement.
          </p>

          <div className="mx-auto mt-10 max-w-3xl">
            <NLSearchInput size="large" />
          </div>

          <div className="mx-auto mt-8 max-w-5xl rounded-[10px] border border-border bg-card p-5 text-left shadow-sm">
            <div className="mb-3 text-xs font-medium text-muted-foreground">
              Or use conventional filters
            </div>
            <Suspense fallback={<div className="h-20" />}>
              <SearchBar variant="inline" />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Featured properties
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Hand-picked listings across Sydney&apos;s most in-demand suburbs.
            </p>
          </div>
          <Link href="/search" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'shrink-0' })}>
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ListingGrid listings={featured} priorityCount={3} />
      </section>

      {/* Suburb highlights */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Explore suburbs
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Growth trajectory, rental yield, school catchments, flood risk and liveability — all in one report card.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {suburbs.map((suburb) => (
              <Link
                key={suburb.slug}
                href={`/suburb/${suburb.slug}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-card"
              >
                {suburb.heroImage && (
                  <Image
                    src={suburb.heroImage}
                    alt={suburb.name}
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    unoptimized
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="text-xs opacity-80">{suburb.region}</div>
                  <div className="mt-1 text-lg font-semibold">{suburb.name}</div>
                  <div className="mt-1 text-xs opacity-90">
                    Median ${(suburb.stats.medianPrice / 1000000).toFixed(2)}M
                    {' · '}
                    {suburb.stats.grossYield.toFixed(1)}% yield
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works teaser */}
      <section className="border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6">
          <h2 className="mb-10 text-center text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            The AI co-pilot, built for property
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">Natural language search</h3>
              <p className="text-sm text-muted-foreground">
                Ask for a &ldquo;3-bed house near good schools under $1.5M&rdquo; — no filter gymnastics required.
              </p>
            </div>
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Mic className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">Voice mode</h3>
              <p className="text-sm text-muted-foreground">
                Talk to Whitetail like a knowledgeable local agent. It listens, understands, and responds.
              </p>
            </div>
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Map className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">Suburb intelligence</h3>
              <p className="text-sm text-muted-foreground">
                Growth trends, yields, school catchments, flood risk and liveability — in one unified report card.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
