// Journey stage logic — wired up in M7

import type { JourneyStage, ToolSuggestion } from '@/lib/utils/types'

/**
 * Returns the tool suggestion for a given journey stage.
 */
export function getToolSuggestion(stage: JourneyStage): ToolSuggestion | null {
  const suggestions: Partial<Record<JourneyStage, ToolSuggestion>> = {
    shortlisting: {
      tool: 'comparison',
      reason: "You've been viewing a few properties — want to compare them side by side?",
    },
    'getting-serious': {
      tool: 'loan-calculator',
      reason: 'Based on your search, a quick affordability check might help narrow things down.',
    },
    'ready-to-buy': {
      tool: 'conveyancer',
      reason: "When you're ready to make an offer, having a conveyancer lined up saves time.",
    },
    settlement: {
      tool: 'inspection-calendar',
      reason: "A building inspection before settlement is strongly recommended.",
    },
  }

  return suggestions[stage] ?? null
}

/**
 * Infer a new journey stage from a user action or message.
 * Returns the same stage if no advancement is warranted.
 */
export function inferStageFromAction(
  currentStage: JourneyStage,
  action: 'viewed-listing' | 'saved-listing' | 'asked-loan' | 'asked-conveyancer' | 'asked-settlement'
): JourneyStage {
  const transitions: Record<string, JourneyStage> = {
    'browsing:saved-listing': 'shortlisting',
    'browsing:viewed-listing': 'browsing',
    'shortlisting:asked-loan': 'getting-serious',
    'getting-serious:asked-conveyancer': 'ready-to-buy',
    'ready-to-buy:asked-settlement': 'settlement',
  }

  return transitions[`${currentStage}:${action}`] ?? currentStage
}
