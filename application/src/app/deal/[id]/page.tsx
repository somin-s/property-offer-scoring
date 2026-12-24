import DealLoader from '@/components/deal/DealLoader'

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <DealLoader dealId={id} />
}
