import { NextRequest, NextResponse } from 'next/server'
import { transcribeAudio } from '@/lib/voice/deepgram'

export async function POST(req: NextRequest) {
  if (!process.env.DEEPGRAM_API_KEY) {
    return NextResponse.json({ error: 'STT not configured' }, { status: 503 })
  }

  const audio = await req.blob()
  const contentType = req.headers.get('content-type') ?? 'audio/webm'

  try {
    const transcript = await transcribeAudio(audio, { contentType })
    return NextResponse.json({ transcript })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[stt] Deepgram error:', message)
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
