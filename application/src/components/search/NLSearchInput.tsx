'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { Sparkles, Mic, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface NLSearchInputProps {
  placeholder?: string
  size?: 'default' | 'large'
  initialValue?: string
}

const EXAMPLE_QUERIES = [
  '3-bed house near good schools under $1.5M',
  'beachfront apartment in Bondi',
  'family home with yard in Marrickville',
  'investment townhouse in Parramatta under $1M',
]

export default function NLSearchInput({
  placeholder = 'Describe what you are looking for...',
  size = 'default',
  initialValue = '',
}: NLSearchInputProps) {
  const router = useRouter()
  const [value, setValue] = useState(initialValue)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim()) return
    const params = new URLSearchParams({ q: value.trim() })
    router.push(`/search?${params.toString()}`)
  }

  const handleExample = (example: string) => {
    setValue(example)
    inputRef.current?.focus()
  }

  const isLarge = size === 'large'

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <div
          className={`group relative flex items-center gap-2 rounded-full border-2 border-accent bg-background/30 shadow-sm backdrop-blur-[10px] transition-all focus-within:border-accent focus-within:shadow-md ${
            isLarge ? 'px-5 py-3' : 'px-4 py-2'
          }`}
        >
          <Sparkles
            className={`shrink-0 text-primary ${isLarge ? 'h-5 w-5' : 'h-4 w-4'}`}
            strokeWidth={2}
          />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className={`flex-1 bg-transparent outline-none placeholder:text-muted-foreground ${
              isLarge ? 'text-base' : 'text-sm'
            }`}
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={`shrink-0 rounded-full ${isLarge ? 'h-10 w-10' : 'h-8 w-8'}`}
            title="Voice search (coming in M6)"
          >
            <Mic className={isLarge ? 'h-5 w-5' : 'h-4 w-4'} />
            <span className="sr-only">Voice search</span>
          </Button>
          <Button
            type="submit"
            size={isLarge ? 'default' : 'sm'}
            className="shrink-0 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Ask now
            <ArrowRight className={isLarge ? 'h-4 w-4' : 'h-3 w-3'} />
          </Button>
        </div>
      </form>

      {isLarge && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Try:</span>
          {EXAMPLE_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleExample(q)}
              className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted hover:text-foreground"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
