import { ShieldCheck, Banknote, FileText, Home } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BADGE_LABELS } from '@/lib/utils/credibility'
import type { Badge } from '@/lib/utils/types'

const BADGE_ICONS: Record<string, React.ReactNode> = {
  'finance-ready': <ShieldCheck className="h-3 w-3" />,
  'deposit-proof': <Banknote className="h-3 w-3" />,
  'contract-reviewed': <FileText className="h-3 w-3" />,
  'inspection-attended': <Home className="h-3 w-3" />,
}

interface CredibilityBarProps {
  score: number
  badges: Badge[]
  showBadges?: boolean
  size?: 'sm' | 'md'
}

export default function CredibilityBar({
  score,
  badges,
  showBadges = true,
  size = 'md',
}: CredibilityBarProps) {
  const barColor =
    score >= 70 ? 'bg-emerald-500' : score >= 30 ? 'bg-amber-500' : 'bg-destructive'
  const textColor =
    score >= 70 ? 'text-emerald-700' : score >= 30 ? 'text-amber-600' : 'text-destructive'

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 overflow-hidden rounded-full bg-muted h-2">
          <div
            className={cn('h-full rounded-full transition-all', barColor)}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className={cn('tabular-nums font-semibold shrink-0', textColor, size === 'sm' ? 'text-xs' : 'text-sm')}>
          {score}/100
        </span>
      </div>

      {showBadges && badges.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {badges.map((b) => (
            <span
              key={b.type}
              title={`${BADGE_LABELS[b.type]} — verified by ${b.verifier}`}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
            >
              {BADGE_ICONS[b.type]}
              {BADGE_LABELS[b.type]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
