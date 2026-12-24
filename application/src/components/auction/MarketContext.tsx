import type { AuctionComp } from '@/lib/utils/types'

interface MarketContextProps {
  clearanceRateSuburb: number
  clearanceRatePriceBand: number
  recentComps: AuctionComp[]
  reserve: number
  listingPrice: number
}

const fmtPrice = (n: number) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

export default function MarketContext({
  clearanceRateSuburb,
  clearanceRatePriceBand,
  recentComps,
  reserve,
  listingPrice,
}: MarketContextProps) {
  const priceBandLabel = `$${Math.round(listingPrice * 0.8 / 100000) / 10}M–$${Math.round(listingPrice * 1.2 / 100000) / 10}M`

  return (
    <div className="flex flex-col gap-4">
      {/* Clearance rates */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-muted/20 px-4 py-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">Suburb clearance (last 90d)</div>
          <div className="text-2xl font-bold text-foreground tabular-nums">{clearanceRateSuburb}%</div>
        </div>
        <div className="rounded-lg border border-border bg-muted/20 px-4 py-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">{priceBandLabel} band</div>
          <div className="text-2xl font-bold text-foreground tabular-nums">{clearanceRatePriceBand}%</div>
        </div>
      </div>

      {/* Reserve as price guide context */}
      <p className="text-xs text-muted-foreground leading-relaxed">
        At {clearanceRateSuburb}% clearance, demand in this suburb is strong. Reserve of {fmtPrice(reserve)} sits within the price band range — conditions are competitive.
      </p>

      {/* Recent comps */}
      <div>
        <div className="mb-2 text-xs font-semibold text-foreground">Recent comparable sales</div>
        <div className="flex flex-col gap-1.5">
          {recentComps.map((comp) => (
            <div key={comp.address} className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs">
              <div className="min-w-0">
                <div className="font-medium text-foreground truncate">{comp.address}</div>
                <div className="text-muted-foreground">{comp.suburb} · {comp.beds}bd · {comp.distanceKm}km away · {new Date(comp.soldDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}</div>
              </div>
              <div className="shrink-0 ml-3 font-semibold tabular-nums text-foreground">{fmtPrice(comp.soldPrice)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
