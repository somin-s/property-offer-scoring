// App-wide constants — Whitetail

export const SUBURBS = [
  'surry-hills',
  'marrickville',
  'bondi',
  'parramatta',
  'chatswood',
] as const

export type SuburbSlug = typeof SUBURBS[number]

export const SUBURB_NAMES: Record<SuburbSlug, string> = {
  'surry-hills': 'Surry Hills',
  'marrickville': 'Marrickville',
  'bondi': 'Bondi',
  'parramatta': 'Parramatta',
  'chatswood': 'Chatswood',
}

export const PROPERTY_TYPES = [
  'house',
  'apartment',
  'townhouse',
  'terrace',
  'unit',
] as const

export const JOURNEY_STAGES = [
  'browsing',
  'shortlisting',
  'getting-serious',
  'ready-to-buy',
  'settlement',
] as const

export const PRICE_RANGES = [
  { label: 'Under $500K', min: 0, max: 500000 },
  { label: '$500K – $750K', min: 500000, max: 750000 },
  { label: '$750K – $1M', min: 750000, max: 1000000 },
  { label: '$1M – $1.5M', min: 1000000, max: 1500000 },
  { label: '$1.5M – $2M', min: 1500000, max: 2000000 },
  { label: '$2M+', min: 2000000, max: undefined },
]

export const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'llama3.1:8b'

export const APP_NAME = 'Whitetail'
export const APP_TAGLINE = 'Search properties by talking naturally'
