'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { SUBURBS, SUBURB_NAMES, PROPERTY_TYPES, PRICE_RANGES } from '@/lib/utils/constants'

interface SearchBarProps {
  variant?: 'inline' | 'sidebar'
}

/**
 * Conventional filter row: suburb, property type, beds, price range.
 * Syncs with URL query params so state is shareable and deep-linkable.
 */
export default function SearchBar({ variant = 'inline' }: SearchBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [suburb, setSuburb] = useState<string>(searchParams.get('suburb') ?? 'any')
  const [propertyType, setPropertyType] = useState<string>(searchParams.get('propertyType') ?? 'any')
  const [beds, setBeds] = useState<string>(searchParams.get('bedsMin') ?? 'any')
  const [baths, setBaths] = useState<string>(searchParams.get('bathsMin') ?? 'any')
  const [priceRangeIdx, setPriceRangeIdx] = useState<string>(searchParams.get('priceRangeIdx') ?? 'any')

  // Reset local form state when the URL changes (e.g. NL search applies new filters).
  // https://react.dev/reference/react/useState#storing-information-from-previous-renders
  const paramsKey = searchParams.toString()
  const [prevKey, setPrevKey] = useState(paramsKey)
  if (prevKey !== paramsKey) {
    setPrevKey(paramsKey)
    setSuburb(searchParams.get('suburb') ?? 'any')
    setPropertyType(searchParams.get('propertyType') ?? 'any')
    setBeds(searchParams.get('bedsMin') ?? 'any')
    setBaths(searchParams.get('bathsMin') ?? 'any')
    setPriceRangeIdx(searchParams.get('priceRangeIdx') ?? 'any')
  }

  // base-ui Select emits string | null — coerce to string.
  const setStr = (setter: (v: string) => void) => (v: string | null) => setter(v ?? 'any')

  const handleApply = () => {
    const params = new URLSearchParams()
    const q = searchParams.get('q')
    if (q) params.set('q', q)
    if (suburb !== 'any') params.set('suburb', suburb)
    if (propertyType !== 'any') params.set('propertyType', propertyType)
    if (beds !== 'any') params.set('bedsMin', beds)
    if (baths !== 'any') params.set('bathsMin', baths)
    if (priceRangeIdx !== 'any') params.set('priceRangeIdx', priceRangeIdx)
    router.push(`/search?${params.toString()}`)
  }

  const layoutClass = variant === 'inline'
    ? 'flex flex-col gap-3 sm:flex-row sm:items-end sm:flex-wrap'
    : 'flex flex-col gap-4'

  const fieldClass = variant === 'inline'
    ? 'flex-1 min-w-[140px]'
    : 'w-full'

  return (
    <div className={layoutClass}>
      <div className={fieldClass}>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Suburb</label>
        <Select value={suburb} onValueChange={setStr(setSuburb)}>
          <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any suburb</SelectItem>
            {SUBURBS.map((slug) => (
              <SelectItem key={slug} value={slug}>{SUBURB_NAMES[slug]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={fieldClass}>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Property type</label>
        <Select value={propertyType} onValueChange={setStr(setPropertyType)}>
          <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any type</SelectItem>
            {PROPERTY_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={fieldClass}>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Beds</label>
        <Select value={beds} onValueChange={setStr(setBeds)}>
          <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="1">1+</SelectItem>
            <SelectItem value="2">2+</SelectItem>
            <SelectItem value="3">3+</SelectItem>
            <SelectItem value="4">4+</SelectItem>
            <SelectItem value="5">5+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className={fieldClass}>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Baths</label>
        <Select value={baths} onValueChange={setStr(setBaths)}>
          <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="1">1+</SelectItem>
            <SelectItem value="2">2+</SelectItem>
            <SelectItem value="3">3+</SelectItem>
            <SelectItem value="4">4+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className={fieldClass}>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Price range</label>
        <Select value={priceRangeIdx} onValueChange={setStr(setPriceRangeIdx)}>
          <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any price</SelectItem>
            {PRICE_RANGES.map((range, i) => (
              <SelectItem key={i} value={String(i)}>{range.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={variant === 'inline' ? 'sm:self-end' : ''}>
        <Button onClick={handleApply} className="w-full sm:w-auto">
          Apply filters
        </Button>
      </div>
    </div>
  )
}
