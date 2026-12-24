'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Offer } from '@/lib/utils/types'

interface CounterPanelProps {
  offer: Offer
  onSubmit: (counterPrice: number, counterNote: string) => Promise<void>
  onCancel: () => void
}

export default function CounterPanel({ offer, onSubmit, onCancel }: CounterPanelProps) {
  const [price, setPrice] = useState(offer.price.toString())
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const parsedPrice = parseInt(price.replace(/[^0-9]/g, ''), 10)
  const valid = !isNaN(parsedPrice) && parsedPrice > 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid) return
    setSubmitting(true)
    try {
      await onSubmit(parsedPrice, note)
    } finally {
      setSubmitting(false)
    }
  }

  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">
          Counter to {offer.buyerAlias}
        </h4>
        <button onClick={onCancel} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="counter-price" className="text-xs">
            Counter price <span className="text-muted-foreground">(their offer: {fmtPrice(offer.price)})</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
            <Input
              id="counter-price"
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ''))}
              className="pl-7"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="counter-note" className="text-xs">Note (optional)</Label>
          <Input
            id="counter-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. We'd prefer a 42-day settlement…"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={!valid || submitting} className="flex-1">
            {submitting ? 'Sending…' : 'Send Counter'}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </div>
  )
}
