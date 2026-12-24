type BadgeType = 'finance-ready' | 'deposit-proof' | 'contract-reviewed' | 'inspection-attended'
type Badge = { type: BadgeType }
type OfferCondition = string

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
