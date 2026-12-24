import { NextRequest, NextResponse } from 'next/server'
import { getDeal, addMessage } from '@/lib/data/deals'
import { dealChatStream } from '@/lib/ai/deal'
import type { AIMessage } from '@/lib/ai/client'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const deal = getDeal(id)
  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 })

  let body: { messages: Array<{ role: string; content: string }> }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const messages: AIMessage[] = body.messages.map((m) => ({
    role: m.role as 'user' | 'assistant' | 'system',
    content: m.content,
  }))

  const lastUser = messages.findLast((m) => m.role === 'user')
  if (lastUser) {
    addMessage(id, {
      id: `msg-${Date.now()}`,
      role: 'buyer',
      text: lastUser.content,
      at: new Date().toISOString(),
    })
  }

  try {
    const stream = await dealChatStream(messages, deal)
    const encoder = new TextEncoder()

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        let fullText = ''
        const reader = stream.getReader()
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            fullText += value
            controller.enqueue(encoder.encode(value))
          }
        } finally {
          reader.releaseLock()
        }
        if (fullText) {
          addMessage(id, {
            id: `msg-ai-${Date.now()}`,
            role: 'ai',
            text: fullText,
            at: new Date().toISOString(),
          })
        }
        controller.close()
      },
    })

    return new Response(readable, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch {
    return NextResponse.json({ error: 'AI unavailable' }, { status: 503 })
  }
}
