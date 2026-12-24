import type { Offer, OfferEvent } from '@/lib/utils/types'
import { buildSeedOffers } from '@/data/seed-offers'

const store = new Map<string, Offer>()
const seededListings = new Set<string>()

export function seedOffersForListing(listingId: string, listingPrice: number): void {
  if (seededListings.has(listingId)) return
  seededListings.add(listingId)
  for (const offer of buildSeedOffers(listingId, listingPrice)) {
    store.set(offer.id, offer)
  }
}

export function getOffersForListing(listingId: string): Offer[] {
  return [...store.values()].filter((o) => o.listingId === listingId)
}

export function getOffer(id: string): Offer | undefined {
  return store.get(id)
}

export function createOffer(offer: Offer): Offer {
  store.set(offer.id, offer)
  return offer
}

export function patchOffer(
  id: string,
  patch: Partial<Offer>,
  event?: OfferEvent
): Offer | null {
  const offer = store.get(id)
  if (!offer) return null
  const updated: Offer = {
    ...offer,
    ...patch,
    history: event ? [...offer.history, event] : offer.history,
  }
  store.set(id, updated)
  return updated
}

// A listing is locked once any offer on it has been accepted.
// Only one offer per listing can reach `accepted` — mirrors the legal reality
// that signing an acceptance binds the vendor to that buyer.
export function isListingLocked(listingId: string): boolean {
  return getOffersForListing(listingId).some((o) => o.status === 'accepted')
}

// When an offer is accepted, decline all other active offers for the same listing.
// Returns null when the offer doesn't exist OR the listing is already locked.
export function acceptOffer(id: string): Offer | null {
  const offer = store.get(id)
  if (!offer) return null
  if (isListingLocked(offer.listingId)) return null

  const now = new Date().toISOString()
  const accepted = patchOffer(id, { status: 'accepted' }, { type: 'accepted', at: now, by: 'seller' })

  for (const other of getOffersForListing(offer.listingId)) {
    if (other.id !== id && other.status === 'active') {
      patchOffer(other.id, { status: 'declined' }, { type: 'declined', at: now, by: 'seller' })
    }
  }

  return accepted
}
