import type { Campaign, FunnelDayPoint } from '@/lib/utils/types'

function isoDay(daysAgo: number): string {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().split('T')[0]
}

function buildTimeline(): FunnelDayPoint[] {
  // 28-day campaign — peaks in week 2, steady in weeks 3-4
  const weeklyShape = [
    // week 1 — launch buzz
    [180, 220, 195, 210, 240, 310, 290],
    // week 2 — peak (open home weekend surge)
    [195, 225, 205, 215, 260, 340, 320],
    // week 3 — sustained
    [155, 175, 160, 170, 190, 245, 230],
    // week 4 — late interest
    [130, 145, 135, 140, 155, 195, 180],
  ]

  const points: FunnelDayPoint[] = []
  let day = 27
  for (const week of weeklyShape) {
    for (const views of week) {
      const saves = Math.round(views * (0.06 + Math.random() * 0.02))
      const inspections = Math.round(saves * (0.18 + Math.random() * 0.06))
      points.push({ date: isoDay(day), views, saves, inspections })
      day--
    }
  }
  return points.sort((a, b) => a.date.localeCompare(b.date))
}

export function buildSeedCampaign(listingId: string, listingPrice: number): Campaign {
  const timeline = buildTimeline()
  const totalViews = timeline.reduce((s, d) => s + d.views, 0)
  const totalSaves = timeline.reduce((s, d) => s + d.saves, 0)
  const totalInspections = timeline.reduce((s, d) => s + d.inspections, 0)

  return {
    id: `campaign-${listingId}`,
    listingId,
    launchedAt: isoDay(28),
    method: 'auction',
    funnel: {
      views: totalViews,
      saves: totalSaves,
      comparisons: Math.round(totalSaves * 0.45),
      inspections: totalInspections,
      offers: 3,
      conversionRate: parseFloat(((3 / totalViews) * 100).toFixed(2)),
      timeline,
    },
    digests: [
      {
        id: 'digest-w1',
        weekOf: isoDay(21),
        summary:
          'Week 1 delivered strong opening momentum with 1,255 views and 89 saves — a 7.1% save rate that sits well above the Surry Hills campaign average of 5.2%. The listing photo set is performing particularly well on mobile. Open home attendance was solid at 11 groups, though price-sensitive buyers dominated early enquiry.',
        recommendation:
          'Hold price. Buyer interest is broad — auction conditions are forming well.',
        generatedAt: isoDay(21),
      },
    ],
    strategyOptions: [
      {
        method: 'auction',
        label: 'Auction',
        estimatedPriceMin: Math.round(listingPrice * 0.94 / 5000) * 5000,
        estimatedPriceMax: Math.round(listingPrice * 1.08 / 5000) * 5000,
        estimatedDaysOnMarket: 32,
        rationale:
          'Surry Hills clearance rates are running at 78% — well above the Sydney average. Multiple registered inspectors signal competitive bidding. Auction maximises the price ceiling when buyer urgency is high.',
        recommended: true,
      },
      {
        method: 'private-treaty',
        label: 'Private Treaty',
        estimatedPriceMin: Math.round(listingPrice * 0.91 / 5000) * 5000,
        estimatedPriceMax: Math.round(listingPrice * 1.01 / 5000) * 5000,
        estimatedDaysOnMarket: 51,
        rationale:
          'Private treaty offers seller control and flexibility to negotiate conditions, but typically achieves 4–6% below auction in a competitive inner-Sydney market. Suits sellers who prioritise certainty over maximum price.',
        recommended: false,
      },
      {
        method: 'openn-style',
        label: 'Openn Negotiation',
        estimatedPriceMin: Math.round(listingPrice * 0.93 / 5000) * 5000,
        estimatedPriceMax: Math.round(listingPrice * 1.05 / 5000) * 5000,
        estimatedDaysOnMarket: 38,
        rationale:
          'Openn allows pre-qualified buyers to place offers online with transparent bidding. Suits buyers who cannot attend a physical auction. Achieves prices between private treaty and traditional auction — ideal if the primary buyer pool includes interstate or international purchasers.',
        recommended: false,
      },
    ],
    agentStats: {
      totalSales: 28,
      avgDaysOnMarket: 34,
      clearanceRate: 78,
      suburbAvgDaysOnMarket: 41,
      suburbClearanceRate: 68,
    },
    demandBySuburb: [
      { suburb: 'Surry Hills', count: 412, pct: 35 },
      { suburb: 'Newtown',     count: 212, pct: 18 },
      { suburb: 'Glebe',       count: 141, pct: 12 },
      { suburb: 'Marrickville', count: 129, pct: 11 },
      { suburb: 'Chippendale', count: 106, pct: 9 },
      { suburb: 'Other',       count: 176, pct: 15 },
    ],
  }
}
