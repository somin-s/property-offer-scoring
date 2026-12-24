'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { AIMessage } from '@/lib/ai/client'

const STARTERS = [
  "What does Special Condition 12 mean for me if my loan falls through?",
  "How much should I budget for the expected special levy?",
  "Should I be worried about purchasing this unconditionally?",
  "What's the easement and how does it affect what I can build?",
]

interface ContractChatProps {
  reviewId: string
}

interface Message {
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
}

export default function ContractChat({ reviewId }: ContractChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "I've reviewed this contract. Ask me anything about it — special conditions, risks, what clauses mean for you as a buyer.",
    },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || sending) return

      const userMsg: Message = { role: 'user', content: trimmed }
      const assistantMsg: Message = { role: 'assistant', content: '', streaming: true }
      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setInput('')
      setSending(true)

      // Build the message history for the API (exclude streaming placeholder)
      const history: AIMessage[] = [...messages, userMsg].map(({ role, content }) => ({
        role,
        content,
      }))

      try {
        const res = await fetch('/api/contract/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history, reviewId }),
        })

        if (!res.ok || !res.body) throw new Error(`Chat failed: ${res.status}`)

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let raw = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          raw += decoder.decode(value, { stream: true })
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = { ...next[next.length - 1], content: raw, streaming: true }
            return next
          })
        }

        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = { ...next[next.length - 1], content: raw, streaming: false }
          return next
        })
      } catch (err) {
        console.error('[ContractChat] send failed:', err)
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            ...next[next.length - 1],
            content: 'Sorry — the explainer is offline. Check that Ollama is running.',
            streaming: false,
          }
          return next
        })
      } finally {
        setSending(false)
      }
    },
    [messages, reviewId, sending]
  )

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void send(input)
    }
  }

  return (
    <div className="flex h-full min-h-[520px] flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <span className="text-sm font-semibold text-foreground">Chat with this contract</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
          >
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                m.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground'
              )}
            >
              {m.content || (m.streaming ? <span className="opacity-50">…</span> : '')}
            </div>
          </div>
        ))}
      </div>

      {/* Starter prompts (shown until first user message) */}
      {messages.length === 1 && (
        <div className="border-t border-border px-4 py-3">
          <p className="mb-2 text-xs text-muted-foreground">Suggested questions</p>
          <div className="flex flex-col gap-1.5">
            {STARTERS.map((q) => (
              <button
                key={q}
                onClick={() => void send(q)}
                disabled={sending}
                className="rounded-lg border border-border bg-background px-3 py-2 text-left text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-muted/40 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border bg-background px-3 py-2">
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 focus-within:border-primary/50">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about any clause or condition…"
            disabled={sending}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
          />
          <Button
            size="icon"
            className="h-7 w-7 rounded-full"
            onClick={() => void send(input)}
            disabled={!input.trim() || sending}
            aria-label="Send message"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
