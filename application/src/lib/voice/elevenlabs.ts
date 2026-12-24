// ElevenLabs TTS client — server-only.
// Streams synthesised audio for text using the configured voice ID.

export interface ElevenLabsOptions {
  voiceId?: string
  modelId?: string
  stability?: number
  similarityBoost?: number
}

export async function synthesizeSpeech(
  text: string,
  opts: ElevenLabsOptions = {}
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = process.env.ELEVENLABS_API_KEY
  const voiceId = opts.voiceId ?? process.env.ELEVENLABS_VOICE_ID
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY not set — add it to .env.local')
  }
  if (!voiceId) {
    throw new Error('ELEVENLABS_VOICE_ID not set — pick one from elevenlabs.io/app/voice-library')
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: opts.modelId ?? 'eleven_turbo_v2_5',
        voice_settings: {
          stability: opts.stability ?? 0.5,
          similarity_boost: opts.similarityBoost ?? 0.75,
        },
      }),
    }
  )

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`ElevenLabs ${res.status}: ${err}`)
  }
  if (!res.body) {
    throw new Error('ElevenLabs returned no body')
  }

  return res.body
}
