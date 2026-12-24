import { notFound } from 'next/navigation'
import { getListingById } from '@/lib/data/listings'
import DealRoomShell from '@/components/deal-room/DealRoomShell'

interface DealRoomPageProps {
  params: Promise<{ id: string }>
}

export default async function DealRoomPage({ params }: DealRoomPageProps) {
  const { id } = await params
  const listing = await getListingById(id)
  if (!listing) notFound()

  const address = `${listing.address.street}, ${listing.address.suburb} ${listing.address.state} ${listing.address.postcode}`

  return (
    <DealRoomShell
      listingId={id}
      listingAddress={address}
      listingPrice={listing.price}
    />
  )
}
