import { NextRequest, NextResponse } from 'next/server'
import { synthesizeSpeech } from '@/lib/voice/elevenlabs'

export async function POST(req: NextRequest) {
  if (!process.env.ELEVENLABS_API_KEY || !process.env.ELEVENLABS_VOICE_ID) {
    return NextResponse.json({ error: 'TTS not configured' }, { status: 503 })
  }

  const { text } = await req.json()
  if (!text?.trim()) {
    return NextResponse.json({ error: 'No text' }, { status: 400 })
  }

  try {
    const audioStream = await synthesizeSpeech(text)
    return new NextResponse(audioStream, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[tts] ElevenLabs error:', message)
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
