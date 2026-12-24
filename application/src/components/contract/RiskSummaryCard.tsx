import { AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react'
import type { ContractReview } from '@/lib/utils/types'

interface RiskSummaryCardProps {
  review: ContractReview
}

export default function RiskSummaryCard({ review }: RiskSummaryCardProps) {
  const high = review.clauses.filter((c) => c.risk === 'high').length
  const medium = review.clauses.filter((c) => c.risk === 'medium').length
  const low = review.clauses.filter((c) => c.risk === 'low').length

  const scoreColor =
    review.riskScore >= 70
      ? 'text-destructive'
      : review.riskScore >= 40
        ? 'text-amber-500'
        : 'text-emerald-600'

  const scoreBarColor =
    review.riskScore >= 70
      ? 'bg-destructive'
      : review.riskScore >= 40
        ? 'bg-amber-500'
        : 'bg-emerald-500'

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-5 flex flex-wrap items-start gap-4">
        {/* Traffic lights */}
        <div className="flex flex-1 gap-3">
          <RiskPill
            icon={<AlertTriangle className="h-4 w-4" />}
            count={high}
            label="High risk"
            colorClass="bg-destructive/10 text-destructive border-destructive/20"
          />
          <RiskPill
            icon={<AlertCircle className="h-4 w-4" />}
            count={medium}
            label="Medium risk"
            colorClass="bg-amber-500/10 text-amber-600 border-amber-500/20"
          />
          <RiskPill
            icon={<CheckCircle className="h-4 w-4" />}
            count={low}
            label="Low risk"
            colorClass="bg-emerald-500/10 text-emerald-700 border-emerald-500/20"
          />
        </div>

        {/* Risk score */}
        <div className="flex flex-col items-end gap-1 min-w-[120px]">
          <div className="text-xs text-muted-foreground">Overall risk score</div>
          <div className={`text-3xl font-bold tabular-nums ${scoreColor}`}>
            {review.riskScore}
            <span className="text-base font-normal text-muted-foreground">/100</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all ${scoreBarColor}`}
              style={{ width: `${review.riskScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Summary */}
      <p className="text-sm leading-relaxed text-muted-foreground">{review.summary}</p>
    </div>
  )
}

function RiskPill({
  icon,
  count,
  label,
  colorClass,
}: {
  icon: React.ReactNode
  count: number
  label: string
  colorClass: string
}) {
  return (
    <div className={`flex flex-1 flex-col items-center gap-1 rounded-lg border px-4 py-3 ${colorClass}`}>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-2xl font-bold tabular-nums">{count}</span>
      </div>
      <span className="text-xs font-medium">{label}</span>
    </div>
  )
}
