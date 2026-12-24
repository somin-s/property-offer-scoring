'use client'
import { useState } from 'react'
import { Separator } from '@/components/ui/separator'

function computeMonthly(price: number, depositPct: number, ratePct: number, termYrs: number) {
  const principal = price * (1 - depositPct / 100)
  const r = ratePct / 100 / 12
  const n = termYrs * 12
  if (r === 0) return principal / n
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

function fmt(n: number) {
  return n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })
}

export default function LoanCalculatorMock() {
  const [price, setPrice] = useState(1_650_000)
  const [deposit, setDeposit] = useState(20)
  const [rate, setRate] = useState(6.5)
  const [term, setTerm] = useState(30)

  const monthly = computeMonthly(price, deposit, rate, term)
  const principal = price * (1 - deposit / 100)
  const totalRepaid = monthly * term * 12
  const totalInterest = totalRepaid - principal

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Loan Calculator</h2>
        <p className="mt-1 text-sm text-muted-foreground">Indicative repayments only — not financial advice.</p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <Field label={`Property price: ${fmt(price)}`}>
          <input
            type="range" min={300_000} max={5_000_000} step={25_000}
            value={price} onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>$300k</span><span>$5M</span>
          </div>
        </Field>

        <Field label={`Deposit: ${deposit}% (${fmt(price * deposit / 100)})`}>
          <input
            type="range" min={5} max={50} step={1}
            value={deposit} onChange={(e) => setDeposit(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>5%</span><span>50%</span>
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={`Interest rate: ${rate.toFixed(1)}% p.a.`}>
            <input
              type="range" min={2} max={12} step={0.1}
              value={rate} onChange={(e) => setRate(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>2%</span><span>12%</span>
            </div>
          </Field>

          <Field label={`Loan term: ${term} years`}>
            <input
              type="range" min={5} max={30} step={5}
              value={term} onChange={(e) => setTerm(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>5 yr</span><span>30 yr</span>
            </div>
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="text-center mb-4">
          <div className="text-xs text-muted-foreground uppercase tracking-wide">Monthly repayment</div>
          <div className="text-5xl font-bold text-primary mt-1">{fmt(monthly)}</div>
          <div className="text-xs text-muted-foreground mt-1">per month</div>
        </div>
        <Separator className="my-4" />
        <div className="grid grid-cols-3 gap-4 text-center">
          <StatCell label="Loan amount" value={fmt(principal)} />
          <StatCell label="Total repaid" value={fmt(totalRepaid)} />
          <StatCell label="Total interest" value={fmt(totalInterest)} />
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-sm font-medium text-foreground">{label}</div>
      {children}
    </div>
  )
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-sm font-semibold text-foreground">{value}</div>
    </div>
  )
}
