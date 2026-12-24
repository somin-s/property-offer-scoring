'use client'
import { useState } from 'react'
import { CalendarDays, MapPin, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Slot {
  id: string
  date: string       // display
  time: string
  address: string
  suburb: string
  agent: string
}

const SLOTS: Slot[] = [
  { id: 's1', date: 'Sat 19 Apr', time: '10:00 – 10:30 am', address: '1 Example Lane', suburb: 'Surry Hills', agent: 'Sample Contact 9' },
  { id: 's2', date: 'Sat 19 Apr', time: '11:00 – 11:30 am', address: '3 Example Lane', suburb: 'Surry Hills', agent: 'Sample Contact 4' },
  { id: 's3', date: 'Sun 20 Apr', time: '1:00 – 1:30 pm',  address: '4 Example Lane', suburb: 'Marrickville', agent: 'Sample Contact 5' },
  { id: 's4', date: 'Sat 26 Apr', time: '9:30 – 10:00 am', address: '10 Sample Street', suburb: 'Bondi', agent: 'Sample Contact 6' },
  { id: 's5', date: 'Sat 26 Apr', time: '12:00 – 12:30 pm', address: '10 Sample Street', suburb: 'Parramatta', agent: 'Sample Contact 7' },
  { id: 's6', date: 'Sun 27 Apr', time: '2:00 – 2:30 pm', address: '10 Sample Street', suburb: 'Chatswood', agent: 'Demo Agent 3' },
]

export default function InspectionCalendar() {
  const [booked, setBooked] = useState<Set<string>>(new Set())

  const toggle = (id: string) =>
    setBooked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const grouped = SLOTS.reduce<Record<string, Slot[]>>((acc, s) => {
    ;(acc[s.date] ??= []).push(s)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <CalendarDays className="h-6 w-6 text-primary" />
        <div>
          <h2 className="text-xl font-semibold text-foreground">Inspection Schedule</h2>
          <p className="text-sm text-muted-foreground">Upcoming open homes — tap to book a reminder.</p>
        </div>
      </div>

      {booked.size > 0 && (
        <div className="rounded-lg border border-border bg-primary/5 px-4 py-3 text-sm text-primary">
          {booked.size} inspection{booked.size > 1 ? 's' : ''} added to your calendar.
        </div>
      )}

      <div className="space-y-6">
        {Object.entries(grouped).map(([date, slots]) => (
          <div key={date}>
            <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {date}
            </div>
            <div className="space-y-2">
              {slots.map((slot) => {
                const isBooked = booked.has(slot.id)
                return (
                  <div
                    key={slot.id}
                    className={[
                      'flex items-center justify-between rounded-lg border px-4 py-3 transition-colors',
                      isBooked
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border bg-card',
                    ].join(' ')}
                  >
                    <div className="space-y-0.5">
                      <div className="font-medium text-foreground">{slot.address}</div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />{slot.suburb}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />{slot.time}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">Agent: {slot.agent}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      {isBooked && <Badge variant="secondary" className="text-[10px]">Booked</Badge>}
                      <Button
                        size="sm"
                        variant={isBooked ? 'outline' : 'default'}
                        className="h-7 text-xs"
                        onClick={() => toggle(slot.id)}
                      >
                        {isBooked ? 'Remove' : 'Add'}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
