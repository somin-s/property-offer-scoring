'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Clause } from '@/lib/utils/types'

interface ClauseListProps {
  clauses: Clause[]
}

const RISK_CONFIG = {
  high: {
    border: 'border-l-destructive',
    badge: 'bg-destructive/10 text-destructive border-destructive/30',
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    label: 'High',
  },
  medium: {
    border: 'border-l-amber-500',
    badge: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
    icon: <AlertCircle className="h-3.5 w-3.5" />,
    label: 'Medium',
  },
  low: {
    border: 'border-l-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
    icon: <CheckCircle className="h-3.5 w-3.5" />,
    label: 'Low',
  },
} satisfies Record<Clause['risk'], { border: string; badge: string; icon: React.ReactNode; label: string }>

export default function ClauseList({ clauses }: ClauseListProps) {
  const [expanded, setExpanded] = useState<string | null>(null)

  // Sort: high → medium → low
  const sorted = [...clauses].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 }
    return order[a.risk] - order[b.risk]
  })

  return (
    <div className="flex flex-col gap-2">
      <h3 className="mb-1 text-sm font-semibold text-foreground">
        Clause analysis ({clauses.length})
      </h3>
      {sorted.map((clause) => {
        const config = RISK_CONFIG[clause.risk]
        const isOpen = expanded === clause.id

        return (
          <button
            key={clause.id}
            onClick={() => setExpanded(isOpen ? null : clause.id)}
            className={cn(
              'w-full rounded-lg border border-l-4 bg-card text-left transition-colors hover:bg-muted/40',
              config.border
            )}
          >
            <div className="flex items-start gap-3 px-4 py-3">
              <div className="mt-0.5 shrink-0">
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{clause.heading}</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
                      config.badge
                    )}
                  >
                    {config.icon}
                    {config.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{clause.text}</p>
              </div>
            </div>

            {isOpen && (
              <div className="border-t border-border bg-muted/20 px-4 py-3">
                <p className="text-xs font-semibold text-muted-foreground mb-1">What this means for you</p>
                <p className="text-sm leading-relaxed text-foreground">{clause.rationale}</p>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
