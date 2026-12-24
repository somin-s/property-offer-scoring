'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sparkles, X, Send, Mic, MicOff, Volume2, VolumeX, Square, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useJourney } from '@/contexts/JourneyContext'
import { extractShortcuts, type Shortcut } from '@/lib/ai/chat'
import { useVoice, type VoiceError } from '@/hooks/useVoice'
import type { ChatMessage } from '@/lib/utils/types'
import ChatBubble from './ChatBubble'
import WaveformVisualizer from './WaveformVisualizer'

interface StreamingMessage extends ChatMessage {
  shortcuts?: Shortcut[]
  streaming?: boolean
}

const VOICE_ERROR_TITLE: Record<VoiceError, string> = {
  'permission-denied': 'Microphone blocked',
  'no-microphone': 'No microphone found',
  unsupported: 'Voice not supported',
  'recognition-failed': 'Voice input failed',
}

const VOICE_ERROR_MESSAGE: Record<VoiceError, string> = {
  'permission-denied':
    'Click the lock icon in your address bar and allow microphone access, then try again.',
  'no-microphone': 'Connect a microphone and reload the page to use voice input.',
  unsupported: 'This browser doesn’t support voice input. Try Chrome on desktop.',
  'recognition-failed': 'Something went wrong with voice input. Please try again.',
}

const GREETING: StreamingMessage = {
  role: 'assistant',
  content:
    "Hi — I'm your Whitetail co-pilot. Ask me about suburbs, properties, or your buying journey.",
  timestamp: new Date().toISOString(),
  shortcuts: [
    { kind: 'navigate', target: '/suburb/marrickville', label: 'Suburb report: Marrickville' },
    { kind: 'tool', target: 'loan-calculator', label: 'Loan calculator' },
  ],
}

export default function CoPilotPanel() {
  const [messages, setMessages] = useState<StreamingMessage[]>([GREETING])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [unread, setUnread] = useState(0)
  const [hint, setHint] = useState<string | null>(null)
  const [ttsEnabled, setTtsEnabled] = useState(true)

  const pathname = usePathname()
  const { stage, toolSuggestion, copilotOpen: open, openCopilot, closeCopilot } = useJourney()
  const scrollRef = useRef<HTMLDivElement>(null)

  const {
    listening,
    speaking,
    analyserNode,
    voiceError,
    dismissVoiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useVoice({
    onTranscript: (text) => {
      setInput(text)
      // Auto-send after brief delay to show the transcript
      setTimeout(() => {
        setInput('')
        sendMessage(text)
      }, 400)
    },
  })

  useEffect(() => {
    if (!open) return
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (!toolSuggestion || open) return
    setHint(toolSuggestion.reason)
    setUnread((u) => u + 1)
  }, [toolSuggestion, open])

  const openPanel = useCallback(() => {
    openCopilot()
    setUnread(0)
    setHint(null)
  }, [openCopilot])

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || sending) return

      const userMsg: StreamingMessage = {
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      }
      const assistantMsg: StreamingMessage = {
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        streaming: true,
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setSending(true)

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, userMsg].map(({ role, content, timestamp }) => ({
              role,
              content,
              timestamp,
            })),
            stage,
            currentPage: pathname,
          }),
        })

        if ((!res.ok && res.status !== 503 && res.status !== 502) || !res.body) throw new Error(`Chat failed: ${res.status}`)

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let raw = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          raw += decoder.decode(value, { stream: true })
          const parsed = extractShortcuts(raw)
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = {
              ...next[next.length - 1],
              content: parsed.display,
              shortcuts: parsed.shortcuts,
              streaming: true,
            }
            return next
          })
        }

        const final = extractShortcuts(raw)
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            ...next[next.length - 1],
            content: final.display,
            shortcuts: final.shortcuts,
            streaming: false,
          }
          return next
        })

        if (ttsEnabled && final.display) {
          speak(final.display)
        }
      } catch (err) {
        console.error('[copilot] send failed:', err)
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            ...next[next.length - 1],
            content: 'Sorry — I had trouble reaching the co-pilot. Please try again.',
            streaming: false,
          }
          return next
        })
      } finally {
        setSending(false)
      }
    },
    [messages, pathname, sending, stage, speak, ttsEnabled]
  )

  const send = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed) return
    setInput('')
    sendMessage(trimmed)
  }, [input, sendMessage])

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const toggleMic = () => {
    if (listening) stopListening()
    else void startListening()
  }

  return (
    <>
      {/* Floating toggle button */}
      {!open && (
        <div className="fixed right-6 bottom-6 z-50 flex flex-col items-end gap-2">
          {hint && (
            <button
              onClick={openPanel}
              className="max-w-xs rounded-2xl border border-border bg-background px-3 py-2 text-left text-sm text-foreground shadow-lg transition-all hover:border-primary/40 hover:shadow-xl"
            >
              <div className="mb-0.5 flex items-center gap-1.5 text-xs font-medium text-primary">
                <Sparkles className="h-3 w-3" />
                Co-pilot
              </div>
              {hint}
            </button>
          )}
          <Button
            onClick={openPanel}
            size="lg"
            className="relative h-12 w-12 rounded-full p-0 shadow-lg"
            aria-label="Open co-pilot"
          >
            <Sparkles className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {unread}
              </span>
            )}
          </Button>
        </div>
      )}

      {/* Expanded panel */}
      {open && (
        <div className="fixed right-6 bottom-6 z-50 flex h-[600px] max-h-[calc(100vh-3rem)] w-[380px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Co-pilot</div>
                <div className="text-[11px] text-muted-foreground">Stage: {stage}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {/* TTS mute toggle */}
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={() => {
                  if (speaking) stopSpeaking()
                  setTtsEnabled((v) => !v)
                }}
                title={ttsEnabled ? 'Mute voice responses' : 'Enable voice responses'}
              >
                {ttsEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={closeCopilot}
                className="h-7 w-7"
                aria-label="Close co-pilot"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
            {messages.map((m, i) => (
              <ChatBubble
                key={i}
                role={m.role}
                content={m.content}
                shortcuts={m.shortcuts}
                streaming={m.streaming}
                onShortcut={closeCopilot}
              />
            ))}
          </div>

          {/* Voice status bar */}
          {(listening || speaking) && (
            <div className="flex items-center gap-2 border-t border-border bg-primary/5 px-4 py-1.5">
              {listening ? (
                <WaveformVisualizer analyser={analyserNode} active={listening} />
              ) : (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
              )}
              <span className="text-xs text-primary">
                {listening ? 'Listening…' : 'Speaking…'}
              </span>
              {speaking && (
                <button
                  onClick={stopSpeaking}
                  className="ml-auto text-xs text-muted-foreground hover:text-foreground"
                >
                  <Square className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {/* Voice error banner */}
          {voiceError && (
            <div className="flex items-start gap-2 border-t border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              <div className="flex-1 text-foreground">
                <div className="font-medium">{VOICE_ERROR_TITLE[voiceError]}</div>
                <div className="mt-0.5 text-muted-foreground">
                  {VOICE_ERROR_MESSAGE[voiceError]}
                </div>
              </div>
              <button
                onClick={dismissVoiceError}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-border bg-background px-3 py-2">
            <div className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 focus-within:border-primary/50">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={listening ? 'Listening…' : 'Ask about suburbs, stamp duty, anything…'}
                disabled={sending || listening}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
              />
              <Button
                size="icon"
                variant={listening ? 'destructive' : 'ghost'}
                className="h-7 w-7 rounded-full"
                onClick={toggleMic}
                title={listening ? 'Stop listening' : 'Start voice input'}
                disabled={sending}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button
                size="icon"
                className="h-7 w-7 rounded-full"
                onClick={send}
                disabled={!input.trim() || sending}
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
