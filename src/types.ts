export type AuctionStatus = 'upcoming' | 'live' | 'sold' | 'passed-in'

export interface AuctionBid {
  id: string
  auctionId: string
  bidderId: string
  bidderLabel: string
  amount: number
  timestamp: string
  suspicious?: boolean
}
