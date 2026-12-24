// Core TypeScript types — Whitetail
import type { FeatureCollection } from 'geojson'
// Defined per ER-4.5 in PROJECT_SPEC.md

export interface Listing {
  id: string
  slug: string
  address: {
    street: string
    suburb: string
    state: string
    postcode: string
  }
  price: number
  priceDisplay: string           // e.g. "$1,200,000" or "Contact Agent"
  propertyType: 'house' | 'apartment' | 'townhouse' | 'terrace' | 'unit'
  beds: number
  baths: number
  parking: number
  landSize?: number              // sqm
  description: string
  features: string[]
  images: string[]               // paths relative to /public/
  agentId: string
  suburb: string                 // suburb slug
  listedDate: string             // ISO date string
}

export interface SuburbStats {
  medianPrice: number
  medianRent: number
  grossYield: number             // percentage, e.g. 4.2
  liveabilityScore: number       // 1–100
  growthTrajectory: {
    year: number
    medianPrice: number
  }[]
}

export interface School {
  name: string
  type: 'primary' | 'secondary'
  rating: number                 // 1–10
  coordinates: [number, number]  // [lng, lat]
}

export interface Suburb {
  slug: string
  name: string
  postcode: string
  region: string                 // e.g. "Inner West", "Eastern Suburbs"
  stats: SuburbStats
  schools: School[]
  floodRisk: {
    level: 'low' | 'medium' | 'high'
    zones: FeatureCollection
  }
  liveability: {
    transport: number            // 1–100
    dining: number
    parks: number
    safety: number
  }
  coordinates: [number, number]  // centre [lng, lat]
  heroImage?: string
}

export interface Agent {
  id: string
  name: string
  photo: string
  agency: string
  phone: string
  email: string
  bio: string
  suburbs: string[]              // suburb slugs
}

export type JourneyStage =
  | 'browsing'
  | 'shortlisting'
  | 'getting-serious'
  | 'ready-to-buy'
  | 'settlement'

export interface PropertyFilters {
  suburb?: string
  propertyType?: Listing['propertyType']
  bedsMin?: number
  bedsMax?: number
  bathsMin?: number
  priceMin?: number
  priceMax?: number
  features?: string[]
  query?: string                 // raw NL query text
}

export interface SearchResult {
  listings: Listing[]
  total: number
  filters: PropertyFilters       // resolved filters (useful for NL transparency UI)
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface ToolSuggestion {
  tool: 'loan-calculator' | 'comparison' | 'inspection-calendar' | 'conveyancer' | 'contract-explainer'
  reason: string                 // why the co-pilot is surfacing this tool now
}

export interface Clause {
  id: string
  heading: string
  text: string
  risk: 'high' | 'medium' | 'low'
  rationale: string
}

export interface ContractReview {
  id: string
  listingId: string
  buyerId: string
  uploadedAt: string
  clauses: Clause[]
  summary: string
  riskScore: number              // 0–100 (higher = riskier)
  reviewed: boolean
}

export type ConditionStatus = 'pending' | 'satisfied' | 'waived' | 'failed'

export interface DealCondition {
  id: string
  type: string
  label: string
  owner: 'buyer' | 'seller' | 'conveyancer'
  deadlineDays: number
  deadlineDate: string
  status: ConditionStatus
  notes?: string
  updatedAt?: string
}

export interface DealMessage {
  id: string
  role: 'buyer' | 'seller' | 'conveyancer' | 'ai'
  text: string
  at: string
}

export type DealStatus = 'active' | 'exchanged' | 'collapsed'

export interface Deal {
  id: string
  listingId: string
  offerId: string
  buyerId: string
  agreedPrice: number
  createdAt: string
  exchangeTargetDate: string
  conditions: DealCondition[]
  status: DealStatus
  thread: DealMessage[]
}

export interface FunnelDayPoint {
  date: string
  views: number
  saves: number
  inspections: number
}

export interface FunnelMetrics {
  views: number
  saves: number
  comparisons: number
  inspections: number
  offers: number
  conversionRate: number
  timeline: FunnelDayPoint[]
}

export interface CampaignDigest {
  id: string
  weekOf: string
  summary: string
  recommendation?: string
  generatedAt: string
}

export type SaleMethod = 'auction' | 'private-treaty' | 'openn-style'

export interface StrategyRecommendation {
  method: SaleMethod
  label: string
  estimatedPriceMin: number
  estimatedPriceMax: number
  estimatedDaysOnMarket: number
  rationale: string
  recommended: boolean
}

export interface Campaign {
  id: string
  listingId: string
  launchedAt: string
  method: SaleMethod
  funnel: FunnelMetrics
  digests: CampaignDigest[]
  strategyOptions: StrategyRecommendation[]
  agentStats: {
    totalSales: number
    avgDaysOnMarket: number
    clearanceRate: number
    suburbAvgDaysOnMarket: number
    suburbClearanceRate: number
  }
  demandBySuburb: Array<{ suburb: string; count: number; pct: number }>
}

export type AuctionStatus = 'upcoming' | 'live' | 'sold' | 'passed-in'

export interface AuctionBid {
  id: string
  auctionId: string
  bidderId: string
  bidderLabel: string
  amount: number
  timestamp: string
  suspicious?: boolean
}

export interface AuctionComp {
  address: string
  suburb: string
  soldPrice: number
  soldDate: string
  beds: number
  distanceKm: number
}

export interface Auction {
  id: string
  listingId: string
  startsAt: string
  reserve: number
  reserveDisclosedAt: string
  status: AuctionStatus
  bids: AuctionBid[]
  registeredBidders: number
  suggestedMax: number
  buyerBudget: number
  clearanceRateSuburb: number
  clearanceRatePriceBand: number
  recentComps: AuctionComp[]
}

export type BadgeType = 'finance-ready' | 'deposit-proof' | 'contract-reviewed' | 'inspection-attended'

export interface Badge {
  type: BadgeType
  verifiedAt: string
  verifier: string
}

export interface OfferCondition {
  type: 'finance' | 'building-pest' | 'strata' | 'sale-of-existing' | 'custom'
  deadlineDays?: number
  note?: string
}

export interface OfferEvent {
  type: 'submitted' | 'countered' | 'accepted' | 'declined' | 'withdrawn'
  at: string
  by: 'buyer' | 'seller' | 'agent'
  note?: string
  amount?: number
}

export type OfferStatus = 'active' | 'accepted' | 'countered' | 'withdrawn' | 'declined'

export interface Offer {
  id: string
  listingId: string
  buyerId: string
  buyerAlias: string
  price: number
  depositPct: number
  settlementDays: number
  conditions: OfferCondition[]
  status: OfferStatus
  credibilityScore: number
  badges: Badge[]
  createdAt: string
  history: OfferEvent[]
  counterPrice?: number
  counterNote?: string
  aiRank?: number
  aiRationale?: string
}
