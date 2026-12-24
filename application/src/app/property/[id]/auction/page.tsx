import { notFound } from 'next/navigation'
import { getListingById } from '@/lib/data/listings'
import { SUBURB_NAMES, type SuburbSlug } from '@/lib/utils/constants'
import AuctionLoader from '@/components/auction/AuctionLoader'

interface AuctionPageProps {
  params: Promise<{ id: string }>
}

export default async function AuctionPage({ params }: AuctionPageProps) {
  const { id } = await params

  const listing = await getListingById(id)
  if (!listing) notFound()

  const suburbName = SUBURB_NAMES[listing.suburb as SuburbSlug] ?? listing.address.suburb
  const listingAddress = `${listing.address.street}, ${suburbName} ${listing.address.state} ${listing.address.postcode}`

  return (
    <AuctionLoader
      listingId={id}
      listingAddress={listingAddress}
      listingPrice={listing.price}
    />
  )
}
