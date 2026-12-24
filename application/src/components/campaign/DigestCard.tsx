'use client'

import { useState } from 'react'
import { Sparkles, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CampaignDigest } from '@/lib/utils/types'

interface DigestCardProps {
  listingId: string
  digests: CampaignDigest[]
  weekNumber: number
  onNewDigest: (text: string) => void
}

export default function DigestCard({ listingId, digests, weekNumber, onNewDigest }: DigestCardProps) {
  const latest = digests[digests.length - 1]
  const [streaming, setStreaming] = useState(false)
  const [streamedText, setStreamedText] = useState('')

  async function generateDigest() {
    setStreaming(true)
    setStreamedText('')
    try {
      const res = await fetch(`/api/campaign/${listingId}/digest`, { method: 'POST' })
      if (!res.ok || !res.body) throw new Error()

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        setStreamedText(full)
      }
      onNewDigest(full)
    } catch {
      setStreamedText('AI digest unavailable — try again shortly.')
    } finally {
      setStreaming(false)
    }
  }

  const displayText = streamedText || latest?.summary || ''
  const displayRec = !streamedText ? latest?.recommendation : undefined

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">AI Weekly Digest</div>
            {latest && !streamedText && (
              <div className="text-[10px] text-muted-foreground">
                Week of {new Date(latest.weekOf).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
              </div>
            )}
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-7 gap-1.5 text-xs"
          disabled={streaming}
          onClick={generateDigest}
        >
          {streaming
            ? <><Loader2 className="h-3 w-3 animate-spin" /> Generating…</>
            : <><RefreshCw className="h-3 w-3" /> Generate Week {weekNumber}</>
          }
        </Button>
      </div>

      {displayText ? (
        <div className="space-y-2">
          <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{displayText}</p>
          {displayRec && (
            <div className="mt-3 rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
              Recommendation: {displayRec}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No digest yet — click &quot;Generate Week {weekNumber}&quot; to create one.
        </p>
      )}
    </div>
  )
}
