import { NextRequest } from 'next/server'
import OpenAI from 'openai'
import { buildSystemPrompt, formatMessages } from '@/lib/ai/chat'
import type { ChatMessage, JourneyStage } from '@/lib/utils/types'

// Co-pilot chat endpoint — streams plain-text tokens back to the client.
//
// POST { messages: ChatMessage[], stage?: JourneyStage, currentPage?: string }
//  → text/plain stream of assistant tokens
//
// Client reads the stream (ReadableStream) and appends tokens to the
// in-flight assistant message. Tool use / shortcuts are handled in a later
// pass via inline markers in the assistant text — see CoPilotPanel.
export async function POST(req: NextRequest) {
  let body: {
    messages?: ChatMessage[]
    stage?: JourneyStage
    currentPage?: string
  } = {}
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON body', { status: 400 })
  }

  const history = body.messages ?? []
  const stage: JourneyStage = body.stage ?? 'browsing'
  const currentPage = body.currentPage

  if (history.length === 0) {
    return new Response('messages is required', { status: 400 })
  }

  const systemPrompt = buildSystemPrompt(stage, currentPage)
  const formatted = formatMessages(history, systemPrompt)

  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    return new Response('Co-pilot needs an OpenAI API key. Set OPENAI_API_KEY in .env.local and restart the server.', { status: 503 })
  }

  try {
    const client = new OpenAI({ apiKey, baseURL: 'https://api.openai.com/v1' })
    const events = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.4-mini',
      input: formatted,
      store: false,
      stream: true,
    }, { signal: req.signal })

    const stream = new ReadableStream<string>({
      async start(controller) {
        try {
          for await (const event of events) {
            if (event.type === 'response.output_text.delta' || event.type === 'response.refusal.delta') {
              controller.enqueue(event.delta)
            }
            if (event.type === 'response.completed') return
            if (event.type === 'response.failed' || event.type === 'response.incomplete') break
          }
          if (!req.signal.aborted) controller.enqueue('\n\n[stream interrupted]')
        } catch {
          if (!req.signal.aborted && controller.desiredSize !== null) controller.enqueue('\n\n[stream interrupted]')
        } finally {
          if (controller.desiredSize !== null) controller.close()
        }
      },
      cancel() {
        events.controller.abort()
      },
    })

    return new Response(stream.pipeThrough(new TextEncoderStream()), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch (error) {
    console.error('[api/chat] OpenAI request failed', error instanceof OpenAI.APIError ? error.status : 'connection error')
    return new Response('Co-pilot is temporarily unavailable. Check the OpenAI API key, model and billing settings.', { status: 502 })
  }
}
