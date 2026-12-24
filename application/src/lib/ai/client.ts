// AI client — currently Ollama (local, free)
// Swap to Claude API: replace baseURL + add Authorization header
// Swap to OpenAI: use openai SDK instead

import { OLLAMA_BASE_URL, OLLAMA_MODEL } from '@/lib/utils/constants'

export interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AIResponse {
  content: string
}

/**
 * Send a chat request to the configured LLM.
 * Returns the full response text (non-streaming).
 */
export async function chat(messages: AIMessage[]): Promise<AIResponse> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      stream: false,
    }),
  })

  if (!res.ok) {
    throw new Error(`AI request failed: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()
  return { content: data.message?.content ?? '' }
}

/**
 * Send a streaming chat request to the configured LLM.
 * Returns a ReadableStream of text chunks.
 */
export async function chatStream(messages: AIMessage[]): Promise<ReadableStream<string>> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      stream: true,
    }),
  })

  if (!res.ok || !res.body) {
    throw new Error(`AI stream request failed: ${res.status}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()

  return new ReadableStream<string>({
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        controller.close()
        return
      }
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n').filter(Boolean)
      for (const line of lines) {
        try {
          const json = JSON.parse(line)
          if (json.message?.content) {
            controller.enqueue(json.message.content)
          }
          if (json.done) controller.close()
        } catch {
          // skip malformed lines
        }
      }
    },
  })
}
