'use client'

import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Sparkles, MessageCircle } from 'lucide-react'
import { APP_NAME } from '@/lib/utils/constants'
import { useJourney } from '@/contexts/JourneyContext'

export default function Header() {
  const { openCopilot } = useJourney()

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Logo / brand */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-foreground">{APP_NAME}</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/search" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Search</Link>
          <Link href="/suburb/surry-hills" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Suburbs</Link>
          <Link href="/tools/loan-calculator" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Tools</Link>
        </nav>

        {/* Right-side actions */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={openCopilot}>
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Ask Whitetail</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
