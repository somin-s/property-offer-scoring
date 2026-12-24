import { NextRequest, NextResponse } from 'next/server'
import { getDeal, patchCondition, patchDealStatus } from '@/lib/data/deals'
import type { ConditionStatus } from '@/lib/utils/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const deal = getDeal(id)
  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
  return NextResponse.json(deal)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const deal = getDeal(id)
  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 })

  let body: { conditionId?: string; status?: ConditionStatus; dealStatus?: string; notes?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (body.conditionId && body.status) {
    const updated = patchCondition(id, body.conditionId, body.status, body.notes)
    return updated ? NextResponse.json(updated) : NextResponse.json({ error: 'Condition not found' }, { status: 404 })
  }

  if (body.dealStatus) {
    const updated = patchDealStatus(id, body.dealStatus as 'active' | 'exchanged' | 'collapsed')
    return updated ? NextResponse.json(updated) : NextResponse.json({ error: 'Failed' }, { status: 500 })
  }

  return NextResponse.json({ error: 'Invalid body — provide conditionId+status or dealStatus' }, { status: 400 })
}
