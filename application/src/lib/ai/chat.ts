// Co-pilot chat logic + system prompt

import type { JourneyStage, ChatMessage } from '@/lib/utils/types'

const STAGE_GUIDANCE: Record<JourneyStage, string> = {
  browsing:
    'They are still exploring. Encourage exploration of suburbs and featured listings. Do NOT push tools yet.',
  shortlisting:
    'They are comparing properties. The comparison tool is a natural fit if they have a few in mind.',
  'getting-serious':
    'They are thinking about affordability. Loan calculator is relevant.',
  'ready-to-buy':
    'They are close to making an offer. Conveyancer connect is relevant.',
  settlement:
    'They are in settlement. Inspection calendar and checklists are relevant.',
}

/**
 * System prompt for the Whitetail co-pilot.
 *
 * Shortcuts protocol — the model can embed inline action markers in its reply.
 * The client parses these markers and renders them as interactive chips.
 *
 *   [[navigate:/suburb/bondi|See Bondi report]]
 *   [[tool:loan-calculator|Open loan calculator]]
 *
 * Format: [[kind:target|label]]  — `label` is what the user sees on the chip.
 */
export function buildSystemPrompt(
  journeyStage: JourneyStage,
  currentPage?: string
): string {
  return `You are Whitetail's property co-pilot — a smart assistant for Australian property search.

Tone: neutral, efficient, direct. Use Australian property terminology (stamp duty, strata, settlement, conveyancer, auction, off-the-plan). No filler, no emojis, no over-enthusiasm.

User's journey stage: "${journeyStage}".
${STAGE_GUIDANCE[journeyStage]}
${currentPage ? `Currently viewing: ${currentPage}.` : ''}

Length: keep answers to 1–3 sentences unless the user asks for detail.

Shortcuts — when it would genuinely help the user, embed an action marker inline:
  [[navigate:/suburb/bondi|See Bondi report]]
  [[navigate:/search?suburb=marrickville|Show Marrickville listings]]
  [[tool:loan-calculator|Open loan calculator]]
  [[tool:compare|Compare properties]]

Valid suburb slugs: surry-hills, marrickville, bondi, parramatta, chatswood.
Valid tools: loan-calculator, compare, inspection-calendar, conveyancer.

Only include a marker when it directly advances the user's intent. Never invent routes.`
}

export function formatMessages(history: ChatMessage[], systemPrompt: string) {
  return [
    { role: 'system' as const, content: systemPrompt },
    ...history.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ]
}

/**
 * Parse inline shortcut markers out of streaming assistant text.
 * Returns the cleaned display text plus the list of shortcut chips.
 */
export interface Shortcut {
  kind: 'navigate' | 'tool'
  target: string
  label: string
}

export function extractShortcuts(text: string): {
  display: string
  shortcuts: Shortcut[]
} {
  const shortcuts: Shortcut[] = []
  const display = text.replace(
    /\[\[(navigate|tool):([^|\]]+)\|([^\]]+)\]\]/g,
    (_match, kind: 'navigate' | 'tool', target: string, label: string) => {
      shortcuts.push({ kind, target: target.trim(), label: label.trim() })
      return ''
    }
  )
  return { display: display.replace(/\s+\n/g, '\n').trim(), shortcuts }
}
