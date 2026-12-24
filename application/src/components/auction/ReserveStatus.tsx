import { ShieldCheck, ShieldAlert, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ReserveStatusProps {
  reserve: number
  currentHigh: number
  reserveDisclosedAt: string
}

const fmtPrice = (n: number) =>
  n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })

export default function ReserveStatus({ reserve, currentHigh, reserveDisclosedAt }: ReserveStatusProps) {
  const met = currentHigh >= reserve
  const disclosedDate = new Date(reserveDisclosedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })

  return (
    <div className={cn(
      'flex flex-wrap items-center gap-4 rounded-xl border px-5 py-3',
      met
        ? 'border-emerald-500/30 bg-emerald-500/5'
        : 'border-amber-500/30 bg-amber-500/5'
    )}>
      <div className="flex items-center gap-2.5">
        {met
          ? <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
          : <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
        }
        <div>
          <div className={cn('text-sm font-semibold', met ? 'text-emerald-700' : 'text-amber-700')}>
            {met ? 'Reserve Met' : 'Below Reserve'}
          </div>
          <div className="text-xs text-muted-foreground">
            Reserve: {fmtPrice(reserve)}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div>
          <div className="text-xs text-muted-foreground">Current high bid</div>
          <div className="text-base font-bold tabular-nums text-foreground">{fmtPrice(currentHigh)}</div>
        </div>
        {met && (
          <div>
            <div className="text-xs text-muted-foreground">Above reserve by</div>
            <div className="text-base font-bold tabular-nums text-emerald-700">+{fmtPrice(currentHigh - reserve)}</div>
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <Info className="h-3 w-3 shrink-0" />
        Reserve disclosed {disclosedDate} · VIC Reserve Disclosure Law 2026
      </div>
    </div>
  )
}
