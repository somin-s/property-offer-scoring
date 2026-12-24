import { Sparkles } from 'lucide-react'

export default function SearchLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      {/* Search bar placeholder */}
      <div className="mx-auto mb-8 h-12 max-w-3xl animate-pulse rounded-full bg-muted" />

      {/* NL-parsing banner — shows while Llama parses the query */}
      <div className="mb-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 animate-pulse text-primary" />
          <div className="text-sm">
            <div className="font-medium text-foreground">Understanding your search…</div>
            <div className="mt-1 text-muted-foreground">
              The AI is parsing your query into filters.
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
        {/* Sidebar skeleton */}
        <div className="space-y-4">
          <div className="h-6 w-24 animate-pulse rounded bg-muted" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        </div>

        {/* Results grid skeleton */}
        <div>
          <div className="mb-4 h-7 w-40 animate-pulse rounded bg-muted" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="aspect-[4/3] animate-pulse bg-muted" />
                <div className="space-y-2 p-4">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
