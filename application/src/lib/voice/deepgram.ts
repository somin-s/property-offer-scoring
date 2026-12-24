// Deepgram STT client — server-only.
// Sends a recorded audio blob to Deepgram /listen and returns the transcript.

export interface DeepgramOptions {
  model?: string
  language?: string
  contentType?: string
}

export async function transcribeAudio(
  audio: Blob | ArrayBuffer,
  opts: DeepgramOptions = {}
): Promise<string> {
  const apiKey = process.env.DEEPGRAM_API_KEY
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY not set — add it to .env.local')
  }

  const model = opts.model ?? 'nova-3'
  const language = opts.language ?? 'en-AU'
  const contentType = opts.contentType ?? 'audio/webm'

  const params = new URLSearchParams({
    model,
    language,
    punctuate: 'true',
    smart_format: 'true',
  })

  const res = await fetch(`https://api.deepgram.com/v1/listen?${params}`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': contentType,
    },
    body: audio,
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Deepgram ${res.status}: ${err}`)
  }

  const data = await res.json()
  return data?.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? ''
}
