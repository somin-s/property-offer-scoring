'use client'
import { useState } from 'react'
import { Phone, Mail, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const CONVEYANCERS = [
  {
    id: 'c1',
    name: 'Sample Contact 1',
    firm: 'Example Partners',
    specialty: 'First home buyers · Inner Sydney',
    rating: 4.9,
    reviews: 124,
    phone: '(00) 0000 0000',
    email: 'demo@example.invalid',
    badge: 'Top rated',
  },
  {
    id: 'c2',
    name: 'Sample Contact 2',
    firm: 'Sample Conveyancing',
    specialty: 'Investment properties · Greater Sydney',
    rating: 4.8,
    reviews: 87,
    phone: '(00) 0000 0000',
    email: 'demo@example.invalid',
    badge: 'Fast turnaround',
  },
  {
    id: 'c3',
    name: 'Sample Contact 3',
    firm: 'Demo Legal',
    specialty: 'Off-the-plan · Strata · Sydney-wide',
    rating: 4.7,
    reviews: 61,
    phone: '(00) 0000 0000',
    email: 'demo@example.invalid',
    badge: null,
  },
]

export default function ConveyancerConnect() {
  const [requested, setRequested] = useState<Set<string>>(new Set())

  const request = (id: string) =>
    setRequested((prev) => new Set([...prev, id]))

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Find a Conveyancer</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Having a conveyancer lined up before you make an offer saves time and reduces risk.
        </p>
      </div>

      <div className="space-y-3">
        {CONVEYANCERS.map((c) => (
          <div
            key={c.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">{c.name}</span>
                {c.badge && (
                  <Badge variant="secondary" className="text-[10px]">{c.badge}</Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground">{c.firm}</div>
              <div className="text-xs text-muted-foreground">{c.specialty}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-foreground">{c.rating}</span>
                <span>({c.reviews} reviews)</span>
              </div>
              <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>
                <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</span>
              </div>
            </div>
            <Button
              size="sm"
              variant={requested.has(c.id) ? 'outline' : 'default'}
              className="shrink-0"
              onClick={() => request(c.id)}
              disabled={requested.has(c.id)}
            >
              {requested.has(c.id) ? 'Requested ✓' : 'Request callback'}
            </Button>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Demo only — these are fictional profiles, not real legal advice.
      </p>
    </div>
  )
}
