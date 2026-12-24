'use client'
import { useEffect, useRef } from 'react'

const BAR_COUNT = 18

export default function WaveformVisualizer({
  analyser,
  active,
}: {
  analyser: AnalyserNode | null
  active: boolean
}) {
  const barsRef = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (!active || !analyser) return

    const data = new Uint8Array(analyser.frequencyBinCount)
    let rafId: number

    const tick = () => {
      analyser.getByteTimeDomainData(data)
      const step = Math.floor(data.length / BAR_COUNT)
      barsRef.current.forEach((bar, i) => {
        if (!bar) return
        const sample = data[i * step] ?? 128
        const amp = Math.abs(sample - 128) / 128
        bar.style.height = `${Math.max(15, amp * 100)}%`
      })
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [analyser, active])

  return (
    <div className="flex h-5 items-center gap-[2px]">
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { barsRef.current[i] = el }}
          className="w-0.5 rounded-full bg-primary"
          style={{
            height: '15%',
            animation:
              active && !analyser
                ? `waveform-bar 0.6s ease-in-out ${(i * 0.04).toFixed(2)}s infinite alternate`
                : 'none',
          }}
        />
      ))}
    </div>
  )
}
