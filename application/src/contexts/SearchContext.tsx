'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { PropertyFilters, SearchResult } from '@/lib/utils/types'

interface SearchContextValue {
  filters: PropertyFilters
  results: SearchResult | null
  isLoading: boolean
  setFilters: (filters: PropertyFilters) => void
  setResults: (results: SearchResult | null) => void
  setIsLoading: (loading: boolean) => void
  resetFilters: () => void
}

const SearchContext = createContext<SearchContextValue | null>(null)

const defaultFilters: PropertyFilters = {}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<PropertyFilters>(defaultFilters)
  const [results, setResults] = useState<SearchResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const resetFilters = () => {
    setFilters(defaultFilters)
    setResults(null)
  }

  return (
    <SearchContext.Provider value={{ filters, results, isLoading, setFilters, setResults, setIsLoading, resetFilters }}>
      {children}
    </SearchContext.Provider>
  )
}

export function useSearch(): SearchContextValue {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearch must be used within a SearchProvider')
  return ctx
}
