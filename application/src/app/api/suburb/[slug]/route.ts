import { NextRequest, NextResponse } from 'next/server'
import { getSuburb } from '@/lib/data/suburbs'

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const suburb = await getSuburb(slug)
  if (!suburb) return NextResponse.json({ error: 'Suburb not found' }, { status: 404 })
  return NextResponse.json(suburb)
}
