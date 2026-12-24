import type { Badge, BadgeType, OfferCondition } from './types'

export const BADGE_POINTS: Record<BadgeType, number> = {
  'finance-ready': 30,
  'deposit-proof': 25,
  'contract-reviewed': 20,
  'inspection-attended': 15,
}

export const BADGE_LABELS: Record<BadgeType, string> = {
  'finance-ready': 'Finance-Ready',
  'deposit-proof': 'Deposit-Proof',
  'contract-reviewed': 'Contract-Reviewed',
  'inspection-attended': 'Inspection-Attended',
}

export const BADGE_DESCRIPTIONS: Record<BadgeType, string> = {
  'finance-ready': 'Unconditional pre-approval from your lender',
  'deposit-proof': 'Bank statements confirming deposit funds',
  'contract-reviewed': 'Completed AI contract review on Whitetail',
  'inspection-attended': 'Attended a registered open home',
}

// Clean offer (no conditions) adds a bonus
const CLEAN_OFFER_BONUS = 10

export function uniqueBadges(badges: Badge[]): Badge[] {
  const seen = new Set<BadgeType>()
  return badges.filter(({ type }) => {
    if (seen.has(type)) return false
    seen.add(type)
    return true
  })
}

export function computeCredibilityScore(badges: Badge[], conditions: OfferCondition[]): number {
  const badgePoints = uniqueBadges(badges).reduce((sum, b) => sum + (BADGE_POINTS[b.type] ?? 0), 0)
  const cleanBonus = conditions.length === 0 ? CLEAN_OFFER_BONUS : 0
  return Math.min(100, badgePoints + cleanBonus)
}
