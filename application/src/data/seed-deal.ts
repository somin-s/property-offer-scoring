import type { Deal, DealCondition } from '@/lib/utils/types'

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

export function buildSeedDeal(
  offerId: string,
  listingId: string,
  agreedPrice: number,
  buyerId: string = 'demo-buyer'
): Deal {
  const now = new Date().toISOString()

  const conditions: DealCondition[] = [
    {
      id: `${offerId}-cond-finance`,
      type: 'finance',
      label: 'Finance approval',
      owner: 'buyer',
      deadlineDays: 14,
      deadlineDate: addDays(now, 14),
      status: 'pending',
    },
    {
      id: `${offerId}-cond-bp`,
      type: 'building-pest',
      label: 'Building & pest inspection',
      owner: 'buyer',
      deadlineDays: 7,
      deadlineDate: addDays(now, 7),
      status: 'pending',
    },
    {
      id: `${offerId}-cond-strata`,
      type: 'strata',
      label: 'Strata report review',
      owner: 'conveyancer',
      deadlineDays: 10,
      deadlineDate: addDays(now, 10),
      status: 'pending',
    },
  ]

  return {
    id: `deal-${offerId}`,
    listingId,
    offerId,
    buyerId,
    agreedPrice,
    createdAt: now,
    exchangeTargetDate: addDays(now, 21),
    conditions,
    status: 'active',
    thread: [
      {
        id: 'msg-welcome',
        role: 'ai',
        text: "Congratulations — your offer has been accepted! I'll monitor your conditions and flag any upcoming deadlines. You have 21 days to contract exchange. Ask me anything about next steps.",
        at: now,
      },
    ],
  }
}
