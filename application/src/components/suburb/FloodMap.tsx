'use client'
import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { AlertTriangle, Droplets } from 'lucide-react'
import type { Suburb } from '@/lib/utils/types'

interface Props {
  center: [number, number]
  floodRisk: Suburb['floodRisk']
}

const RISK_COLOR: Record<string, string> = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
}

const RISK_LABEL: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export default function FloodMap({ center, floodRisk }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !token) return

    mapboxgl.accessToken = token

    let map: mapboxgl.Map
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center,
        zoom: 13,
      })
    } catch (err) {
      console.error('[flood-map] init failed:', err)
      // Mapbox constructor throws synchronously — defer to escape the effect body
      queueMicrotask(() => setLoadFailed(true))
      return
    }

    mapRef.current = map
    map.on('error', (e) => {
      console.error('[flood-map] mapbox error:', e.error)
      setLoadFailed(true)
    })
    map.addControl(new mapboxgl.NavigationControl(), 'top-right')

    map.on('load', () => {
      if (floodRisk.zones.features.length === 0) return

      map.addSource('flood-zones', { type: 'geojson', data: floodRisk.zones })

      map.addLayer({
        id: 'flood-fill',
        type: 'fill',
        source: 'flood-zones',
        paint: {
          'fill-color': RISK_COLOR[floodRisk.level] ?? '#22c55e',
          'fill-opacity': 0.35,
        },
      })

      map.addLayer({
        id: 'flood-outline',
        type: 'line',
        source: 'flood-zones',
        paint: {
          'line-color': RISK_COLOR[floodRisk.level] ?? '#22c55e',
          'line-width': 1.5,
        },
      })
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [center, floodRisk, token])

  if (!token) return <FloodMapFallback floodRisk={floodRisk} reason="no-token" />
  if (loadFailed) return <FloodMapFallback floodRisk={floodRisk} reason="load-failed" />

  return <div ref={containerRef} className="h-full w-full" />
}

function FloodMapFallback({
  floodRisk,
  reason,
}: {
  floodRisk: Suburb['floodRisk']
  reason: 'no-token' | 'load-failed'
}) {
  const color = RISK_COLOR[floodRisk.level] ?? '#22c55e'
  const zoneCount = floodRisk.zones.features.length

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-muted/30">
      <div className="flex items-start gap-2 border-b border-border bg-background/60 px-4 py-3 text-xs text-muted-foreground">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div>
          <div className="font-medium text-foreground">Map unavailable</div>
          <div>
            {reason === 'no-token'
              ? 'Add NEXT_PUBLIC_MAPBOX_TOKEN to .env.local to enable the flood overlay.'
              : 'Map failed to load — showing summary instead.'}
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: `${color}20`, color }}
        >
          <Droplets className="h-7 w-7" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Flood risk</div>
          <div className="mt-0.5 text-2xl font-semibold" style={{ color }}>
            {RISK_LABEL[floodRisk.level] ?? floodRisk.level}
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          {zoneCount} {zoneCount === 1 ? 'zone' : 'zones'} mapped
        </div>
      </div>
    </div>
  )
}
