import Link from 'next/link'
import { Search } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Search className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-2xl font-semibold text-foreground">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We couldn&apos;t find what you were looking for. The listing, suburb, or page may have
        been removed.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href="/" className={cn(buttonVariants())}>
          Back to home
        </Link>
        <Link href="/search" className={cn(buttonVariants({ variant: 'outline' }))}>
          Browse listings
        </Link>
      </div>
    </div>
  )
}
