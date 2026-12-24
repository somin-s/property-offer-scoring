import { chatStream } from './client'
import type { AIMessage } from './client'
import type { Deal } from '@/lib/utils/types'

const DEAL_SYSTEM_PROMPT = (deal: Deal, daysToExchange: number) => {
  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  const conditionSummary = deal.conditions
    .map(
      (c) =>
        `- ${c.label} (owner: ${c.owner}, deadline: ${new Date(c.deadlineDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}, status: ${c.status})`
    )
    .join('\n')

  return `\
You are a helpful Australian property deal assistant embedded in a real estate platform.

An offer of ${fmtPrice(deal.agreedPrice)} has been accepted. The deal is now in the pre-exchange period.

Deal status: ${deal.status}
Days to contract exchange: ${daysToExchange}
Exchange target: ${new Date(deal.exchangeTargetDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}

Outstanding conditions:
${conditionSummary}

Rules:
- Use Australian property terminology (exchange, settlement, Section 66W, vendor, purchaser).
- Be proactive: flag any condition with fewer than 3 days remaining.
- Keep responses concise — 2–4 sentences unless detail is genuinely needed.
- If asked about conditions, refer to the list above.
- Do not give legal advice — recommend a conveyancer for complex issues.`
}

export async function dealChatStream(
  messages: AIMessage[],
  deal: Deal
): Promise<ReadableStream<string>> {
  const now = Date.now()
  const exchange = new Date(deal.exchangeTargetDate).getTime()
  const daysToExchange = Math.max(0, Math.ceil((exchange - now) / (1000 * 60 * 60 * 24)))

  const allMessages: AIMessage[] = [
    { role: 'system', content: DEAL_SYSTEM_PROMPT(deal, daysToExchange) },
    ...messages,
  ]
  return chatStream(allMessages)
}
