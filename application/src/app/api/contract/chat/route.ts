import { NextRequest } from 'next/server'
import { getContractReview } from '@/lib/data/contracts'
import { contractChatStream } from '@/lib/ai/contract'
import type { AIMessage } from '@/lib/ai/client'

// POST /api/contract/chat
// Body: { messages: AIMessage[], reviewId: string }
// → text/plain stream of assistant tokens grounded in the stored contract text
export async function POST(req: NextRequest) {
  let body: { messages?: AIMessage[]; reviewId?: string } = {}
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON body', { status: 400 })
  }

  const { messages, reviewId } = body
  if (!messages?.length) return new Response('messages is required', { status: 400 })
  if (!reviewId) return new Response('reviewId is required', { status: 400 })

  const stored = getContractReview(reviewId)
  if (!stored) {
    return new Response('Contract review not found. Re-upload the contract.', { status: 404 })
  }

  let tokenStream: ReadableStream<string>
  try {
    tokenStream = await contractChatStream(messages, stored.contractText)
  } catch (err) {
    console.error('[api/contract/chat] stream failed:', err)
    return new Response(
      'The contract explainer is offline. Check that Ollama is running.',
      { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    )
  }

  const encoder = new TextEncoder()
  const byteStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = tokenStream.getReader()
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          if (value) controller.enqueue(encoder.encode(value))
        }
      } catch (err) {
        console.error('[api/contract/chat] stream error:', err)
        controller.enqueue(encoder.encode('\n\n[stream interrupted]'))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(byteStream, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  })
}
