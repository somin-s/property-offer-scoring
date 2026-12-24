'use client'

import Link from 'next/link'
import { Sparkles, ArrowRight } from 'lucide-react'
import type { Shortcut } from '@/lib/ai/chat'

interface ChatBubbleProps {
  role: 'user' | 'assistant'
  content: string
  shortcuts?: Shortcut[]
  onShortcut?: (shortcut: Shortcut) => void
  streaming?: boolean
}

const TOOL_ROUTES: Record<string, string> = {
  'loan-calculator': '/tools/loan-calculator',
  compare: '/tools/compare',
  'inspection-calendar': '/tools/inspection-calendar',
  conveyancer: '/tools/conveyancer',
}

export default function ChatBubble({
  role,
  content,
  shortcuts = [],
  onShortcut,
  streaming = false,
}: ChatBubbleProps) {
  const isUser = role === 'user'

  return (
    <div
      className={`flex w-full gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
      )}
      <div
        className={`flex max-w-[85%] flex-col gap-2 rounded-2xl px-3 py-2 text-sm ${
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground'
        }`}
      >
        <div className="whitespace-pre-wrap leading-relaxed">
          {content || (streaming ? '…' : '')}
          {streaming && content && (
            <span className="ml-0.5 inline-block h-3 w-1 animate-pulse bg-current align-middle" />
          )}
        </div>

        {shortcuts.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {shortcuts.map((s, i) => {
              const href =
                s.kind === 'tool'
                  ? TOOL_ROUTES[s.target] ?? s.target
                  : s.target

              return (
                <Link
                  key={`${s.kind}-${s.target}-${i}`}
                  href={href}
                  onClick={() => onShortcut?.(s)}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  {s.label}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
