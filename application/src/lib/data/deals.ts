import type { Deal, DealCondition, DealMessage, ConditionStatus } from '@/lib/utils/types'
import { buildSeedDeal } from '@/data/seed-deal'

const store = new Map<string, Deal>()

export function createDeal(
  offerId: string,
  listingId: string,
  agreedPrice: number,
  buyerId: string
): Deal {
  const existing = [...store.values()].find((d) => d.offerId === offerId)
  if (existing) return existing

  const deal = buildSeedDeal(offerId, listingId, agreedPrice, buyerId)
  store.set(deal.id, deal)
  return deal
}

export function getDeal(id: string): Deal | undefined {
  return store.get(id)
}

export function getDealByOffer(offerId: string): Deal | undefined {
  return [...store.values()].find((d) => d.offerId === offerId)
}

export function getDealByListing(listingId: string): Deal | undefined {
  return [...store.values()].find((d) => d.listingId === listingId)
}

export function patchCondition(
  dealId: string,
  conditionId: string,
  status: ConditionStatus,
  notes?: string
): Deal | null {
  const deal = store.get(dealId)
  if (!deal) return null

  const updated: Deal = {
    ...deal,
    conditions: deal.conditions.map((c): DealCondition =>
      c.id === conditionId
        ? { ...c, status, notes: notes ?? c.notes, updatedAt: new Date().toISOString() }
        : c
    ),
  }
  store.set(dealId, updated)
  return updated
}

export function addMessage(dealId: string, message: DealMessage): Deal | null {
  const deal = store.get(dealId)
  if (!deal) return null

  const updated: Deal = { ...deal, thread: [...deal.thread, message] }
  store.set(dealId, updated)
  return updated
}

export function patchDealStatus(dealId: string, status: Deal['status']): Deal | null {
  const deal = store.get(dealId)
  if (!deal) return null

  const updated: Deal = { ...deal, status }
  store.set(dealId, updated)
  return updated
}
