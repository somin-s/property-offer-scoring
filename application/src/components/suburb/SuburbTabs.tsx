'use client'
import { useState } from 'react'
import { GraduationCap, Droplets } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import GrowthChart from './GrowthChart'
import RentalYieldCard from './RentalYieldCard'
import LiveabilityScore from './LiveabilityScore'
import SchoolMap from './SchoolMap'
import FloodMap from './FloodMap'
import type { Suburb } from '@/lib/utils/types'

const TABS = ['Overview', 'Schools', 'Flood Risk'] as const
type Tab = (typeof TABS)[number]

interface Props {
  suburb: Suburb
}

export default function SuburbTabs({ suburb }: Props) {
  const [active, setActive] = useState<Tab>('Overview')

  return (
    <div>
      <div className="flex gap-0 border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={[
              '-mb-px px-4 py-2.5 text-sm font-medium transition-colors',
              active === tab
                ? 'border-b-2 border-primary text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            ].join(' ')}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {active === 'Overview' && (
          <div className="space-y-4">
            <GrowthChart data={suburb.stats.growthTrajectory} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <RentalYieldCard stats={suburb.stats} />
              <LiveabilityScore
                liveability={suburb.liveability}
                overallScore={suburb.stats.liveabilityScore}
              />
            </div>
          </div>
        )}

        {active === 'Schools' && (
          <div className="space-y-4">
            {suburb.schools.length > 0 && (
              <div className="h-72 overflow-hidden rounded-lg border border-border">
                <SchoolMap center={suburb.coordinates} schools={suburb.schools} />
              </div>
            )}
            <div className="space-y-2">
              {suburb.schools.length === 0 && (
                <p className="text-sm text-muted-foreground">No school data available.</p>
              )}
              {suburb.schools.map((school) => (
                <div
                  key={school.name}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <GraduationCap className="h-5 w-5 shrink-0 text-muted-foreground" />
                    <div>
                      <div className="font-medium text-foreground">{school.name}</div>
                      <div className="text-xs capitalize text-muted-foreground">{school.type} school</div>
                    </div>
                  </div>
                  <Badge variant="secondary">{school.rating}/10</Badge>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Primary
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Secondary
              </span>
            </div>
          </div>
        )}

        {active === 'Flood Risk' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-4">
              <Droplets className="h-5 w-5 shrink-0 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-foreground">Flood risk level</div>
                <div className="mt-1.5">
                  <Badge
                    variant={
                      suburb.floodRisk.level === 'low'
                        ? 'secondary'
                        : suburb.floodRisk.level === 'medium'
                          ? 'outline'
                          : 'destructive'
                    }
                    className="capitalize"
                  >
                    {suburb.floodRisk.level}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="h-80 overflow-hidden rounded-lg border border-border">
              <FloodMap center={suburb.coordinates} floodRisk={suburb.floodRisk} />
            </div>
            {suburb.floodRisk.zones.features.length === 0 && (
              <p className="text-center text-xs text-muted-foreground">
                No flood zones recorded for this suburb.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
