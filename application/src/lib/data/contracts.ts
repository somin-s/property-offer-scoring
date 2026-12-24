import type { ContractReview } from '@/lib/utils/types'

interface StoredReview {
  review: ContractReview
  contractText: string
}

// Module-level store — session-scoped for demo purposes.
// In production this would be a database keyed by userId + listingId.
const store = new Map<string, StoredReview>()

export function saveContractReview(review: ContractReview, contractText: string): void {
  store.set(review.id, { review, contractText })
}

export function getContractReview(id: string): StoredReview | undefined {
  return store.get(id)
}

export function markContractReviewed(id: string): void {
  const entry = store.get(id)
  if (entry) entry.review.reviewed = true
}
