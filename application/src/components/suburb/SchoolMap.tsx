'use client'
import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapPin, AlertTriangle } from 'lucide-react'
import type { School } from '@/lib/utils/types'

interface Props {
  center: [number, number]
  schools: School[]
}

const TYPE_COLOR: Record<School['type'], string> = {
  primary: '#16a34a',
  secondary: '#2563eb',
}

export default function SchoolMap({ center, schools }: Props) {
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
        zoom: 14,
      })
    } catch (err) {
      console.error('[school-map] init failed:', err)
      // Mapbox constructor throws synchronously — defer to escape the effect body
      queueMicrotask(() => setLoadFailed(true))
      return
    }

    mapRef.current = map
    map.on('error', (e) => {
      console.error('[school-map] mapbox error:', e.error)
      setLoadFailed(true)
    })
    map.addControl(new mapboxgl.NavigationControl(), 'top-right')

    schools.forEach((school) => {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        `<div style="font-size:13px;line-height:1.5;padding:2px 4px">
          <strong>${school.name}</strong><br/>
          <span style="color:#666;text-transform:capitalize">${school.type} · ${school.rating}/10</span>
        </div>`
      )
      new mapboxgl.Marker({ color: TYPE_COLOR[school.type] })
        .setLngLat(school.coordinates)
        .setPopup(popup)
        .addTo(map)
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [center, schools, token])

  if (!token) return <SchoolMapFallback schools={schools} reason="no-token" />
  if (loadFailed) return <SchoolMapFallback schools={schools} reason="load-failed" />

  return <div ref={containerRef} className="h-full w-full" />
}

function SchoolMapFallback({
  schools,
  reason,
}: {
  schools: School[]
  reason: 'no-token' | 'load-failed'
}) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-muted/30">
      <div className="flex items-start gap-2 border-b border-border bg-background/60 px-4 py-3 text-xs text-muted-foreground">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div>
          <div className="font-medium text-foreground">Map unavailable</div>
          <div>
            {reason === 'no-token'
              ? 'Add NEXT_PUBLIC_MAPBOX_TOKEN to .env.local to enable interactive maps. School list shown below as fallback.'
              : 'Map failed to load — showing school list as fallback.'}
          </div>
        </div>
      </div>
      <ul className="flex-1 divide-y divide-border overflow-y-auto">
        {schools.map((s) => (
          <li key={s.name} className="flex items-center gap-3 px-4 py-3 text-sm">
            <MapPin
              className="h-4 w-4 shrink-0"
              style={{ color: TYPE_COLOR[s.type] }}
            />
            <div className="flex-1">
              <div className="font-medium text-foreground">{s.name}</div>
              <div className="text-xs capitalize text-muted-foreground">
                {s.type} · {s.rating}/10
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
