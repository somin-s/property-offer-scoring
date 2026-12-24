import { notFound } from 'next/navigation'
import { getListingById } from '@/lib/data/listings'
import ContractExplainer from '@/components/contract/ContractExplainer'

interface ContractPageProps {
  params: Promise<{ id: string }>
}

export default async function ContractPage({ params }: ContractPageProps) {
  const { id } = await params
  const listing = await getListingById(id)
  if (!listing) notFound()

  const address = `${listing.address.street}, ${listing.address.suburb} ${listing.address.state} ${listing.address.postcode}`

  return <ContractExplainer listingId={id} listingAddress={address} />
}
