// Data access layer — agents
// Currently reads from JSON seed files.
// Swap internals to Supabase later without touching any calling code.

import type { Agent } from '@/lib/utils/types'

async function getAgentsData(): Promise<Agent[]> {
  const data = await import('@/data/agents.json')
  return data.default as unknown as Agent[]
}

export async function getAgents(): Promise<Agent[]> {
  return getAgentsData()
}

export async function getAgentById(id: string): Promise<Agent | null> {
  const agents = await getAgentsData()
  return agents.find((a) => a.id === id) ?? null
}
