import { notFound } from 'next/navigation'
import { getListingById } from '@/lib/data/listings'
import { SUBURB_NAMES, type SuburbSlug } from '@/lib/utils/constants'
import CampaignLoader from '@/components/campaign/CampaignLoader'

interface SellerPageProps {
  params: Promise<{ listingId: string }>
}

export default async function SellerPage({ params }: SellerPageProps) {
  const { listingId } = await params

  const listing = await getListingById(listingId)
  if (!listing) notFound()

  const suburbName = SUBURB_NAMES[listing.suburb as SuburbSlug] ?? listing.address.suburb
  const listingAddress = `${listing.address.street}, ${suburbName} ${listing.address.state} ${listing.address.postcode}`

  return <CampaignLoader listingId={listingId} listingAddress={listingAddress} />
}
