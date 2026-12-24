'use client'

import { useState } from 'react'
import { ShieldCheck, Banknote, FileText, Home, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { computeCredibilityScore, BADGE_LABELS, BADGE_DESCRIPTIONS, BADGE_POINTS } from '@/lib/utils/credibility'
import type { Badge, BadgeType, OfferCondition } from '@/lib/utils/types'

const ALL_BADGES: BadgeType[] = ['finance-ready', 'deposit-proof', 'contract-reviewed', 'inspection-attended']

const BADGE_ICONS: Record<BadgeType, React.ReactNode> = {
  'finance-ready':      <ShieldCheck className="h-4 w-4" />,
  'deposit-proof':      <Banknote className="h-4 w-4" />,
  'contract-reviewed':  <FileText className="h-4 w-4" />,
  'inspection-attended': <Home className="h-4 w-4" />,
}

const CONDITION_OPTIONS: { type: OfferCondition['type']; label: string; deadlineDays: number }[] = [
  { type: 'finance', label: 'Finance (14 days)', deadlineDays: 14 },
  { type: 'building-pest', label: 'Building & Pest (7 days)', deadlineDays: 7 },
  { type: 'strata', label: 'Strata report (7 days)', deadlineDays: 7 },
]

interface OfferFormProps {
  listingId: string
  listingPrice: number
  onSubmitted: () => void
}

export default function OfferForm({ listingId, listingPrice, onSubmitted }: OfferFormProps) {
  const defaultPrice = Math.round(listingPrice * 0.95 / 5000) * 5000
  const [price, setPrice] = useState(defaultPrice)
  const [priceInput, setPriceInput] = useState(defaultPrice.toString())
  const [depositPct, setDepositPct] = useState(10)
  const [settlementDays, setSettlementDays] = useState(42)
  const [selectedBadges, setSelectedBadges] = useState<Set<BadgeType>>(new Set())
  const [selectedConditions, setSelectedConditions] = useState<Set<string>>(new Set())
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const badges: Badge[] = [...selectedBadges].map((type) => ({
    type,
    verifiedAt: new Date().toISOString(),
    verifier: 'Whitetail Platform (demo)',
  }))

  const conditions: OfferCondition[] = CONDITION_OPTIONS
    .filter((c) => selectedConditions.has(c.type))
    .map((c) => ({ type: c.type, deadlineDays: c.deadlineDays }))

  const score = computeCredibilityScore(badges, conditions)
  const scoreColor = score >= 70 ? 'text-emerald-600' : score >= 30 ? 'text-amber-500' : 'text-destructive'
  const barColor = score >= 70 ? 'bg-emerald-500' : score >= 30 ? 'bg-amber-500' : 'bg-destructive'

  function toggleBadge(type: BadgeType) {
    setSelectedBadges((prev) => {
      const next = new Set(prev)
      if (next.has(type)) { next.delete(type) } else { next.add(type) }
      return next
    })
  }

  function toggleCondition(type: string) {
    setSelectedConditions((prev) => {
      const next = new Set(prev)
      if (next.has(type)) { next.delete(type) } else { next.add(type) }
      return next
    })
  }

  function handlePriceChange(val: string) {
    const clean = val.replace(/[^0-9]/g, '')
    setPriceInput(clean)
    const n = parseInt(clean, 10)
    if (!isNaN(n)) setPrice(n)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!price || price < 1) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, price, depositPct, settlementDays, conditions, badges }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: `Submit failed: ${res.status}` }))
        throw new Error(data.error ?? `Submit failed: ${res.status}`)
      }
      onSubmitted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  const fmtPrice = (n: number) =>
    n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Price */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="price">Your offer price</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
          <Input
            id="price"
            type="text"
            inputMode="numeric"
            value={priceInput}
            onChange={(e) => handlePriceChange(e.target.value)}
            className="pl-7"
            placeholder={defaultPrice.toString()}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Asking: {fmtPrice(listingPrice)}
          {price > 0 && (
            <span className={cn('ml-2', price >= listingPrice ? 'text-emerald-600' : 'text-amber-600')}>
              ({price >= listingPrice ? '+' : ''}{fmtPrice(price - listingPrice)} vs asking)
            </span>
          )}
        </p>
      </div>

      {/* Deposit + Settlement */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Deposit</Label>
          <div className="flex gap-2">
            {[5, 10, 20].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setDepositPct(pct)}
                className={cn(
                  'flex-1 rounded-lg border py-2 text-sm font-medium transition-colors',
                  depositPct === pct
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/40'
                )}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Settlement</Label>
          <div className="flex gap-2">
            {[30, 42, 60].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setSettlementDays(days)}
                className={cn(
                  'flex-1 rounded-lg border py-2 text-sm font-medium transition-colors',
                  settlementDays === days
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/40'
                )}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conditions */}
      <div className="flex flex-col gap-2">
        <Label>Conditions <span className="font-normal text-muted-foreground">(each reduces appeal)</span></Label>
        <div className="flex flex-col gap-2">
          {CONDITION_OPTIONS.map((c) => (
            <label key={c.type} className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 hover:bg-muted/40">
              <input
                type="checkbox"
                checked={selectedConditions.has(c.type)}
                onChange={() => toggleCondition(c.type)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm text-foreground">{c.label}</span>
              {selectedConditions.has(c.type) && (
                <span className="ml-auto text-xs text-amber-600">−10 pts</span>
              )}
            </label>
          ))}
        </div>
      </div>

      {/* Credibility badges */}
      <div className="flex flex-col gap-2">
        <Label>Credibility badges <span className="font-normal text-muted-foreground">(earn more to strengthen your offer)</span></Label>
        <div className="flex flex-col gap-2">
          {ALL_BADGES.map((type) => {
            const checked = selectedBadges.has(type)
            return (
              <label key={type} className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors',
                checked ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/40'
              )}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBadge(type)}
                  className="h-4 w-4 accent-primary"
                />
                <div className={cn('shrink-0', checked ? 'text-primary' : 'text-muted-foreground')}>
                  {BADGE_ICONS[type]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">{BADGE_LABELS[type]}</div>
                  <div className="text-xs text-muted-foreground">{BADGE_DESCRIPTIONS[type]}</div>
                </div>
                <span className={cn('shrink-0 text-xs font-semibold', checked ? 'text-emerald-600' : 'text-muted-foreground')}>
                  +{BADGE_POINTS[type]} pts
                </span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Live score */}
      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <TrendingUp className="h-4 w-4 text-primary" />
            Your credibility score
          </div>
          <span className={cn('text-xl font-bold tabular-nums', scoreColor)}>{score}/100</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div className={cn('h-full rounded-full transition-all duration-300', barColor)} style={{ width: `${score}%` }} />
        </div>
        {score === 0 && <p className="mt-2 text-xs text-muted-foreground">Add badges above to build your score.</p>}
        {conditions.length > 0 && score < 70 && (
          <p className="mt-2 text-xs text-amber-600">Tip: removing conditions or adding badges strengthens your position.</p>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting || !price} size="lg" className="w-full">
        {submitting ? 'Submitting…' : 'Submit Offer'}
      </Button>
    </form>
  )
}
