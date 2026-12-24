// Voice orchestration notes.
//
// The voice loop is implemented client-side in src/hooks/useVoice.ts:
//   mic → MediaRecorder → POST /api/voice/stt (Deepgram, via lib/voice/deepgram.ts)
//   → transcript injected into chat
//   → chat reply streamed from /api/chat
//   → reply text → POST /api/voice/tts (ElevenLabs, via lib/voice/elevenlabs.ts)
//   → audio played via HTMLAudioElement
//
// Fallback chain if any paid API fails: Web Speech API (browser-native STT + TTS).
//
// This file is intentionally empty — the orchestrator runs in the browser via
// useVoice(). Server-side helpers live in ./deepgram and ./elevenlabs.

export {}
