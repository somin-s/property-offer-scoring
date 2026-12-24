import type { AuctionStatus } from '@/lib/utils/types'

export function createBidTimers(initialStatus: AuctionStatus) {
  const pending = new Set<ReturnType<typeof setTimeout>>()
  let status = initialStatus

  function ended() {
    return status === 'sold' || status === 'passed-in'
  }

  function cancelAll() {
    pending.forEach(timer => clearTimeout(timer))
    pending.clear()
  }

  function close(result: 'sold' | 'passed-in') {
    if (ended()) return
    status = result
    cancelAll()
  }

  function schedule(callback: () => void, delay: number) {
    if (ended()) return
    const timer = setTimeout(() => {
      if (pending.delete(timer) && !ended()) callback()
    }, delay)
    pending.add(timer)
    return () => {
      pending.delete(timer)
      clearTimeout(timer)
    }
  }

  return { ended, schedule, close, cancelAll }
}
