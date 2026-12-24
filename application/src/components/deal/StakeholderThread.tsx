'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { Deal, DealMessage } from '@/lib/utils/types'

type ViewerRole = 'buyer' | 'seller' | 'conveyancer'

interface StakeholderThreadProps {
  deal: Deal
  viewerRole: ViewerRole
}

const ROLE_COLORS: Record<DealMessage['role'], string> = {
  buyer:        'bg-primary/10 text-primary',
  seller:       'bg-amber-500/10 text-amber-700',
  conveyancer:  'bg-purple-500/10 text-purple-700',
  ai:           'bg-muted text-muted-foreground',
}

const STARTER_QUESTIONS = [
  'What should I do next?',
  'When does my finance condition expire?',
  'What happens if a condition fails?',
  'How do I arrange the building inspection?',
]

export default function StakeholderThread({ deal, viewerRole }: StakeholderThreadProps) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>(
    deal.thread
      .filter((m) => m.role !== 'ai' || true)
      .map((m) => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.text,
      }))
  )
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [showStarters, setShowStarters] = useState(messages.filter(m => m.role === 'user').length === 0)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text: string) {
    if (!text.trim() || streaming) return

    const userMsg = { role: 'user' as const, content: text.trim() }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setShowStarters(false)
    setStreaming(true)

    const assistantMsg = { role: 'assistant' as const, content: '' }
    setMessages([...next, assistantMsg])

    try {
      const res = await fetch(`/api/deals/${deal.id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      })
      if (!res.ok || !res.body) throw new Error('Stream unavailable')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setMessages([...next, { role: 'assistant', content: accumulated }])
      }
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Sorry, I could not connect right now. Please try again.' }])
    } finally {
      setStreaming(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Messages */}
      <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              'flex',
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            {msg.role === 'assistant' && (
              <span className={cn('mr-2 mt-1 inline-block h-2 w-2 shrink-0 rounded-full', ROLE_COLORS.ai)} />
            )}
            <div
              className={cn(
                'max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground'
              )}
            >
              {msg.content}
              {streaming && i === messages.length - 1 && msg.role === 'assistant' && msg.content === '' && (
                <Loader2 className="h-3 w-3 animate-spin inline" />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Starter questions */}
      {showStarters && (
        <div className="flex flex-wrap gap-2">
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => { e.preventDefault(); sendMessage(input) }}
        className="flex gap-2"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask as ${viewerRole}…`}
          disabled={streaming}
          className="flex-1 text-sm"
        />
        <Button type="submit" size="sm" disabled={streaming || !input.trim()} className="h-9 w-9 p-0">
          {streaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        </Button>
      </form>
    </div>
  )
}
