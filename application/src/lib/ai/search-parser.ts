// NL search parser — wired up in M4
// Converts a natural language query into structured PropertyFilters

import type { PropertyFilters } from '@/lib/utils/types'
import { chat } from './client'

export async function parseNLQuery(query: string): Promise<PropertyFilters> {
  const prompt = `You are a property search parser. Extract structured search filters from this natural language query.

Query: "${query}"

Respond with ONLY a JSON object using these fields (omit any field that wasn't mentioned):
{
  "suburb": string (one of: surry-hills, marrickville, bondi, parramatta, chatswood),
  "propertyType": string (one of: house, apartment, townhouse, terrace, unit),
  "bedsMin": number,
  "bedsMax": number,
  "bathsMin": number,
  "priceMin": number,
  "priceMax": number,
  "features": string[]
}

Examples:
- "3 bed house in Bondi under 2 million" → {"suburb":"bondi","propertyType":"house","bedsMin":3,"priceMax":2000000}
- "apartment near schools" → {"propertyType":"apartment","features":["near schools"]}

Return ONLY the JSON, no explanation.`

  const response = await chat([{ role: 'user', content: prompt }])

  try {
    const json = response.content.match(/\{[\s\S]*\}/)
    if (!json) return { query }
    return { ...JSON.parse(json[0]), query }
  } catch {
    // If parsing fails, return query only — fallback to full listing set
    return { query }
  }
}
