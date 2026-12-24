import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { APP_NAME } from '@/lib/utils/constants'

export default function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <Sparkles className="h-3 w-3 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-medium text-foreground">{APP_NAME}</span>
            <span className="text-sm text-muted-foreground">— AI-powered property search</span>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/search" className="hover:text-foreground">Search</Link>
            <Link href="/suburb/surry-hills" className="hover:text-foreground">Surry Hills</Link>
            <Link href="/suburb/marrickville" className="hover:text-foreground">Marrickville</Link>
            <Link href="/suburb/bondi" className="hover:text-foreground">Bondi</Link>
            <Link href="/suburb/parramatta" className="hover:text-foreground">Parramatta</Link>
            <Link href="/suburb/chatswood" className="hover:text-foreground">Chatswood</Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-1 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Whitetail. Demo only — no real transactions.</span>
          <span>
            Photos via{' '}
            <a
              href="https://unsplash.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              Unsplash
            </a>
            .
          </span>
        </div>
      </div>
    </footer>
  )
}
