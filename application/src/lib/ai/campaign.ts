import { chatStream } from './client'
import type { AIMessage } from './client'
import type { Campaign } from '@/lib/utils/types'

const DIGEST_SYSTEM_PROMPT = (campaign: Campaign, listingPrice: number, weekNumber: number) => {
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  const { funnel } = campaign
  const saveRate = ((funnel.saves / funnel.views) * 100).toFixed(1)
  const inspectionRate = ((funnel.inspections / funnel.saves) * 100).toFixed(1)

  return `\
You are an AI campaign analyst for an Australian real estate platform. Generate a concise weekly campaign digest for the selling agent and vendor.

Listing price: ${fmtPrice(listingPrice)}
Campaign method: ${campaign.method}
Week: ${weekNumber} of campaign

Current funnel metrics:
- Total views: ${funnel.views.toLocaleString()}
- Saves: ${funnel.saves} (${saveRate}% save rate)
- Comparison tool uses: ${funnel.comparisons}
- Registered inspections: ${funnel.inspections} (${inspectionRate}% of saves)
- Offers received: ${funnel.offers}

Agent clearance rate: ${campaign.agentStats.clearanceRate}% (suburb avg: ${campaign.agentStats.suburbClearanceRate}%)
Agent avg days on market: ${campaign.agentStats.avgDaysOnMarket} (suburb avg: ${campaign.agentStats.suburbAvgDaysOnMarket})

Top demand suburbs: ${campaign.demandBySuburb.slice(0, 3).map(d => `${d.suburb} (${d.pct}%)`).join(', ')}

Write a 3-paragraph weekly digest:
1. Performance summary — how this week compares to campaign norms, highlight standout metrics
2. Buyer sentiment — what the funnel signals tell us about buyer intent and price sensitivity
3. Recommendation — one clear action for the vendor or agent

Use Australian property terminology. Be specific with numbers. Keep it under 200 words total.
End with a one-sentence "Recommendation:" line.`
}

export async function generateDigestStream(
  campaign: Campaign,
  listingPrice: number,
  weekNumber: number
): Promise<ReadableStream<string>> {
  const messages: AIMessage[] = [
    { role: 'system', content: DIGEST_SYSTEM_PROMPT(campaign, listingPrice, weekNumber) },
    { role: 'user', content: 'Generate the weekly digest.' },
  ]
  return chatStream(messages)
}
