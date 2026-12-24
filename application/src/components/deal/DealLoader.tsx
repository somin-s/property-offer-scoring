'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import DealShell from './DealShell'
import type { Deal } from '@/lib/utils/types'

export default function DealLoader({ dealId }: { dealId: string }) {
  const [deal, setDeal] = useState<Deal | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`/api/deals/${dealId}`)
      .then((r) => {
        if (!r.ok) { if (active) setNotFound(true); return null }
        return r.json()
      })
      .then((data: Deal | null) => { if (active && data) setDeal(data) })
    return () => { active = false }
  }, [dealId])

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl py-24 text-center">
        <p className="text-muted-foreground">
          Deal not found. Accept an offer in the{' '}
          <Link href="/" className="text-primary underline">Deal Room</Link> first.
        </p>
      </div>
    )
  }

  if (!deal) {
    return (
      <div className="py-24 text-center text-sm text-muted-foreground">
        Loading deal…
      </div>
    )
  }

  return <DealShell initialDeal={deal} />
}
