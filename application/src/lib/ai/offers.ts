import { computeCredibilityScore, uniqueBadges } from '@/lib/utils/credibility'
import { chat } from './client'
import type { Offer } from '@/lib/utils/types'

interface RankedOffer {
  id: string
  rank: number
  rationale: string
}

// Rank offers via Ollama. Falls back to deterministic sort on failure.
export async function rankOffers(
  submitted: Offer[],
  listingPrice: number
): Promise<{ offers: Offer[]; recommendation: string }> {
  const offers = submitted.map((offer) => {
    const badges = uniqueBadges(offer.badges)
    if (badges.length === offer.badges.length) return offer
    return { ...offer, badges, credibilityScore: computeCredibilityScore(badges, offer.conditions) }
  })
  const active = offers.filter((o) => o.status === 'active')
  if (active.length === 0) return { offers, recommendation: '' }

  const prompt = active.map((o) => ({
    id: o.id,
    alias: o.buyerAlias,
    price: o.price,
    depositPct: o.depositPct,
    settlementDays: o.settlementDays,
    conditions: o.conditions.length,
    credibilityScore: o.credibilityScore,
    badgeCount: o.badges.length,
  }))

  const systemPrompt = `You are an Australian property transaction expert advising a vendor.
Rank these buyer offers from best (1) to worst based on: settlement risk (credibility score + badges), offer price, deposit %, settlement period, and number of conditions.
Return ONLY valid JSON with this exact structure:
{
  "ranked": [{ "id": "...", "rank": 1, "rationale": "one sentence" }],
  "recommendation": "2-3 sentence summary of the top offer and why"
}
No markdown, no explanation outside the JSON.`

  try {
    const response = await chat([
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Listing price: $${listingPrice.toLocaleString('en-AU')}\n\nOffers:\n${JSON.stringify(prompt, null, 2)}`,
      },
    ])

    const parsed: { ranked: RankedOffer[]; recommendation: string } = JSON.parse(response.content)

    const ranked = offers.map((o) => {
      const r = parsed.ranked.find((r) => r.id === o.id)
      return r ? { ...o, aiRank: r.rank, aiRationale: r.rationale } : o
    })

    return { offers: ranked, recommendation: parsed.recommendation }
  } catch {
    // Deterministic fallback: sort by credibility desc, price desc
    const sorted = [...active].sort(
      (a, b) => b.credibilityScore - a.credibilityScore || b.price - a.price
    )
    const ranked = offers.map((o) => {
      const rank = sorted.findIndex((s) => s.id === o.id) + 1
      return rank > 0 ? { ...o, aiRank: rank } : o
    })
    const top = sorted[0]
    const recommendation = `${top.buyerAlias}'s offer of $${top.price.toLocaleString('en-AU')} ranks highest with a credibility score of ${top.credibilityScore}/100${top.conditions.length === 0 ? ' and no conditions' : ''}. This presents the lowest settlement risk.`
    return { offers: ranked, recommendation }
  }
}
