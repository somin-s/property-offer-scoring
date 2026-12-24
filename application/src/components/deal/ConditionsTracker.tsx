'use client'

import { useState } from 'react'
import { CheckCircle, Clock, XCircle, MinusCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Deal, DealCondition, ConditionStatus } from '@/lib/utils/types'

interface ConditionsTrackerProps {
  deal: Deal
  canUpdate?: boolean
  onUpdate?: (deal: Deal) => void
}

const STATUS_CONFIG: Record<ConditionStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending:   { label: 'Pending',   color: 'text-amber-600 bg-amber-500/10 border-amber-500/20',      icon: <Clock className="h-3 w-3" /> },
  satisfied: { label: 'Satisfied', color: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20', icon: <CheckCircle className="h-3 w-3" /> },
  waived:    { label: 'Waived',    color: 'text-muted-foreground bg-muted/30 border-border',          icon: <MinusCircle className="h-3 w-3" /> },
  failed:    { label: 'Failed',    color: 'text-destructive bg-destructive/10 border-destructive/20', icon: <XCircle className="h-3 w-3" /> },
}

const OWNER_COLORS: Record<DealCondition['owner'], string> = {
  buyer:       'bg-primary/10 text-primary',
  seller:      'bg-amber-500/10 text-amber-700',
  conveyancer: 'bg-purple-500/10 text-purple-700',
}

function accentColor(cond: DealCondition): string {
  if (cond.status === 'satisfied') return 'bg-emerald-500'
  if (cond.status === 'failed')    return 'bg-destructive'
  if (cond.status === 'waived')    return 'bg-muted-foreground'
  const days = Math.ceil((new Date(cond.deadlineDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  if (days <= 3) return 'bg-destructive'
  if (days <= 7) return 'bg-amber-500'
  return 'bg-primary'
}

function daysUntil(isoDate: string): number {
  return Math.ceil((new Date(isoDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

export default function ConditionsTracker({ deal, canUpdate = false, onUpdate }: ConditionsTrackerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  async function updateCondition(conditionId: string, status: ConditionStatus) {
    setUpdating(conditionId)
    try {
      const res = await fetch(`/api/deals/${deal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conditionId, status }),
      })
      if (res.ok && onUpdate) onUpdate(await res.json())
    } finally {
      setUpdating(null)
      setExpandedId(null)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {deal.conditions.map((cond) => {
        const cfg = STATUS_CONFIG[cond.status]
        const days = daysUntil(cond.deadlineDate)
        const isExpanded = expandedId === cond.id
        const isUpdating = updating === cond.id
        const clickable = canUpdate && cond.status === 'pending'

        return (
          <div key={cond.id} className="relative overflow-hidden rounded-lg border border-border bg-card">
            {/* Left accent bar */}
            <div className={cn('absolute inset-y-0 left-0 w-1', accentColor(cond))} />

            {/* Main row */}
            <div
              className={cn(
                'flex items-center gap-3 pl-4 pr-4 py-3',
                clickable && 'cursor-pointer hover:bg-muted/30'
              )}
              onClick={() => { if (clickable) setExpandedId(isExpanded ? null : cond.id) }}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground">{cond.label}</div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-full', OWNER_COLORS[cond.owner])}>
                    {cond.owner}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Due {new Date(cond.deadlineDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
                    {cond.status === 'pending' && (
                      <span className={cn('ml-1', days <= 3 ? 'text-destructive font-medium' : days <= 7 ? 'text-amber-600' : '')}>
                        ({days > 0 ? `${days}d` : 'overdue'})
                      </span>
                    )}
                  </span>
                </div>
              </div>

              <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium shrink-0', cfg.color)}>
                {cfg.icon}
                {cfg.label}
              </span>

              {clickable && (
                isExpanded
                  ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              )}
            </div>

            {/* Expand — update controls */}
            {isExpanded && clickable && (
              <div className="flex gap-2 px-4 pb-3 border-t border-border bg-muted/20">
                <div className="pt-2 flex gap-2 w-full">
                  <Button
                    size="sm" className="h-7 text-xs flex-1"
                    disabled={isUpdating}
                    onClick={() => updateCondition(cond.id, 'satisfied')}
                  >
                    Mark Satisfied
                  </Button>
                  <Button
                    size="sm" variant="outline" className="h-7 text-xs flex-1"
                    disabled={isUpdating}
                    onClick={() => updateCondition(cond.id, 'waived')}
                  >
                    Waive
                  </Button>
                  <Button
                    size="sm" variant="ghost"
                    className="h-7 text-xs flex-1 text-destructive hover:text-destructive"
                    disabled={isUpdating}
                    onClick={() => updateCondition(cond.id, 'failed')}
                  >
                    Failed
                  </Button>
                </div>
              </div>
            )}

            {cond.notes && (
              <div className="px-4 pb-3 pt-2 text-xs text-muted-foreground border-t border-border bg-muted/10">
                {cond.notes}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
