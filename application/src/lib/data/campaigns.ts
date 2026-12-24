import type { Campaign, CampaignDigest } from '@/lib/utils/types'
import { buildSeedCampaign } from '@/data/seed-campaign'

const store = new Map<string, Campaign>()

export function seedCampaign(listingId: string, listingPrice: number): Campaign {
  const existing = store.get(listingId)
  if (existing) return existing
  const campaign = buildSeedCampaign(listingId, listingPrice)
  store.set(listingId, campaign)
  return campaign
}

export function getCampaign(listingId: string): Campaign | undefined {
  return store.get(listingId)
}

export function addDigest(listingId: string, digest: CampaignDigest): Campaign | null {
  const campaign = store.get(listingId)
  if (!campaign) return null
  const updated: Campaign = { ...campaign, digests: [...campaign.digests, digest] }
  store.set(listingId, updated)
  return updated
}
