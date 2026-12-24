'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Check, Minus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const LISTINGS = [
  {
    id: 'l001',
    slug: 'sample-home-1',
    address: '1 Example Lane, Surry Hills',
    price: '$1,650,000',
    type: 'Terrace',
    beds: 3, baths: 2, parking: 0, land: 112,
    suburb: 'Surry Hills',
    image: '/placeholder.svg',
    features: ['courtyard', 'renovated kitchen', 'polished floorboards', 'north-facing', 'close to transport'],
  },
  {
    id: 'l003',
    slug: 'sample-home-3',
    address: '3 Example Lane, Surry Hills',
    price: '$2,250,000',
    type: 'Terrace',
    beds: 4, baths: 3, parking: 1, land: 165,
    suburb: 'Surry Hills',
    image: '/placeholder.svg',
    features: ['rooftop terrace', 'city views', 'garage', 'freestanding', 'entertaining deck'],
  },
  {
    id: 'l004',
    slug: 'sample-home-4',
    address: '4 Example Lane, Marrickville',
    price: '$1,485,000',
    type: 'House',
    beds: 3, baths: 2, parking: 2, land: 418,
    suburb: 'Marrickville',
    image: '/placeholder.svg',
    features: ['federation period', 'rear extension', 'landscaped backyard', 'walk to station'],
  },
]

const ALL_FEATURES = Array.from(new Set(LISTINGS.flatMap((l) => l.features))).slice(0, 8)

const prices = LISTINGS.map((l) => parseInt(l.price.replace(/\D/g, '')))
const minPrice = Math.min(...prices)
const maxLand = Math.max(...LISTINGS.map((l) => l.land ?? 0))
const maxBeds = Math.max(...LISTINGS.map((l) => l.beds))

export default function ComparisonView() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Property Comparison</h2>
        <p className="mt-1 text-sm text-muted-foreground">Comparing 3 shortlisted properties.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-36 py-2 pr-4 text-left text-xs font-medium text-muted-foreground" />
              {LISTINGS.map((l) => (
                <th key={l.id} className="min-w-[180px] px-3 py-2 text-left">
                  <div className="relative mb-2 h-28 overflow-hidden rounded-lg bg-muted">
                    <Image src={l.image} alt={l.address} fill className="object-cover" unoptimized />
                  </div>
                  <Link
                    href={`/property/${l.slug}`}
                    className="font-semibold text-foreground hover:text-primary hover:underline"
                  >
                    {l.address}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="Price">
              {LISTINGS.map((l, i) => {
                const p = prices[i]
                return (
                  <td key={l.id} className="px-3 py-2">
                    <span className={p === minPrice ? 'font-bold text-green-600' : 'font-semibold text-foreground'}>
                      {l.price}
                    </span>
                    {p === minPrice && <Badge variant="secondary" className="ml-2 text-[10px]">Best value</Badge>}
                  </td>
                )
              })}
            </Row>
            <Row label="Type">
              {LISTINGS.map((l) => <td key={l.id} className="px-3 py-2 text-foreground">{l.type}</td>)}
            </Row>
            <Row label="Beds">
              {LISTINGS.map((l) => (
                <td key={l.id} className="px-3 py-2">
                  <span className={l.beds === maxBeds ? 'font-bold text-primary' : 'text-foreground'}>{l.beds}</span>
                </td>
              ))}
            </Row>
            <Row label="Baths">
              {LISTINGS.map((l) => <td key={l.id} className="px-3 py-2 text-foreground">{l.baths}</td>)}
            </Row>
            <Row label="Parking">
              {LISTINGS.map((l) => <td key={l.id} className="px-3 py-2 text-foreground">{l.parking}</td>)}
            </Row>
            <Row label="Land (m²)">
              {LISTINGS.map((l) => (
                <td key={l.id} className="px-3 py-2">
                  <span className={l.land === maxLand ? 'font-bold text-primary' : 'text-foreground'}>
                    {l.land ? `${l.land} m²` : '—'}
                  </span>
                </td>
              ))}
            </Row>
            <Row label="Suburb">
              {LISTINGS.map((l) => <td key={l.id} className="px-3 py-2 text-foreground">{l.suburb}</td>)}
            </Row>
            {ALL_FEATURES.map((feat) => (
              <Row key={feat} label={feat} capitalize>
                {LISTINGS.map((l) => (
                  <td key={l.id} className="px-3 py-2">
                    {l.features.includes(feat)
                      ? <Check className="h-4 w-4 text-green-600" />
                      : <Minus className="h-4 w-4 text-muted-foreground/40" />
                    }
                  </td>
                ))}
              </Row>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Row({
  label,
  capitalize,
  children,
}: {
  label: string
  capitalize?: boolean
  children: React.ReactNode
}) {
  return (
    <tr className="border-t border-border">
      <td className={`py-2 pr-4 text-xs font-medium text-muted-foreground ${capitalize ? 'capitalize' : ''}`}>
        {label}
      </td>
      {children}
    </tr>
  )
}
