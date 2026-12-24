'use client'
import { useCallback, useRef, useState } from 'react'

interface UseVoiceOptions {
  onTranscript?: (text: string) => void
}

export type VoiceError = 'permission-denied' | 'no-microphone' | 'unsupported' | 'recognition-failed'

function speakFallback(text: string, onEnd: () => void) {
  const synth = window.speechSynthesis
  synth.cancel()
  const utt = new SpeechSynthesisUtterance(text)
  utt.lang = 'en-AU'
  utt.rate = 1.0
  const voices = synth.getVoices()
  const auVoice = voices.find((v) => v.lang === 'en-AU')
  if (auVoice) utt.voice = auVoice
  utt.onend = onEnd
  utt.onerror = onEnd
  synth.speak(utt)
}

export function useVoice({ onTranscript }: UseVoiceOptions = {}) {
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null)
  const [voiceError, setVoiceError] = useState<VoiceError | null>(null)

  // SpeechRecognition isn't in lib.dom — vendored API, only .start()/.stop() used here
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  const startListening = useCallback(async () => {
    if (typeof window === 'undefined') return

    setVoiceError(null)

    // Deepgram path: MediaRecorder → POST /api/voice/stt
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

        const audioCtx = new AudioContext()
        const analyser = audioCtx.createAnalyser()
        analyser.fftSize = 256
        audioCtx.createMediaStreamSource(stream).connect(analyser)
        audioCtxRef.current = audioCtx
        setAnalyserNode(analyser)

        const chunks: Blob[] = []
        const recorder = new MediaRecorder(stream)

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data)
        }

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop())
          audioCtxRef.current?.close()
          audioCtxRef.current = null

          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' })
          try {
            const res = await fetch('/api/voice/stt', {
              method: 'POST',
              headers: { 'Content-Type': blob.type },
              body: blob,
            })
            if (!res.ok) throw new Error(`STT ${res.status}`)
            const { transcript } = await res.json()
            if (transcript) onTranscript?.(transcript)
          } catch (err) {
            console.warn('[voice] Deepgram STT failed:', err)
          }
        }

        recorder.start()
        mediaRecorderRef.current = recorder
        setListening(true)
        return
      } catch (err) {
        console.warn('[voice] MediaRecorder unavailable, falling back to Web Speech API:', err)
        const name = (err as DOMException)?.name
        if (name === 'NotAllowedError' || name === 'SecurityError') {
          setVoiceError('permission-denied')
          return
        }
        if (name === 'NotFoundError' || name === 'OverconstrainedError') {
          setVoiceError('no-microphone')
          return
        }
        // Other errors (e.g. MediaRecorder unsupported) → fall through to Web Speech API
      }
    }

    // Fallback: Web Speech API
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
    if (!SR) {
      console.warn('[voice] No STT available in this browser')
      setVoiceError('unsupported')
      return
    }
    const recognition = new SR()
    recognition.lang = 'en-AU'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (e: any) => {
      const text: string = e.results[0]?.[0]?.transcript ?? ''
      if (text) onTranscript?.(text)
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (e: any) => {
      setListening(false)
      if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') {
        setVoiceError('permission-denied')
      } else if (e?.error === 'audio-capture') {
        setVoiceError('no-microphone')
      } else if (e?.error) {
        setVoiceError('recognition-failed')
      }
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }, [onTranscript])

  const stopListening = useCallback(() => {
    setListening(false)
    setAnalyserNode(null)
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    mediaRecorderRef.current = null
    recognitionRef.current?.stop()
    recognitionRef.current = null
  }, [])

  const speak = useCallback(async (text: string) => {
    if (!text.trim()) return

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    setSpeaking(true)

    try {
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      if (!res.ok) throw new Error(`ElevenLabs ${res.status}`)

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audioRef.current = audio

      const cleanup = () => {
        setSpeaking(false)
        URL.revokeObjectURL(url)
        audioRef.current = null
      }
      audio.onended = cleanup
      audio.onerror = cleanup
      await audio.play()
    } catch (err) {
      console.warn('[voice] ElevenLabs unavailable, falling back to Web Speech API:', err)
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        speakFallback(text, () => setSpeaking(false))
      } else {
        setSpeaking(false)
      }
    }
  }, [])

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
    setSpeaking(false)
  }, [])

  const dismissVoiceError = useCallback(() => setVoiceError(null), [])

  return {
    listening,
    speaking,
    analyserNode,
    voiceError,
    dismissVoiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  }
}
