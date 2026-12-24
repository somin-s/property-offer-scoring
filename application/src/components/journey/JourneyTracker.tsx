'use client'
import { useEffect } from 'react'
import { useJourney } from '@/contexts/JourneyContext'
import type { inferStageFromAction } from '@/lib/ai/journey'

interface Props {
  action: Parameters<typeof inferStageFromAction>[1]
}

export default function JourneyTracker({ action }: Props) {
  const { trackAction } = useJourney()
  useEffect(() => { trackAction(action) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
