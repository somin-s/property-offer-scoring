import test from 'node:test'
import assert from 'node:assert/strict'
import { appendBid } from './src/appendBid.ts'
import { createBidTimers } from './src/bidTimers.ts'

test('a delayed bid accounts for intervening bids without mutating the list', () => {
  const live = [{ amount: 155 }]
  const next = appendBid([{ amount: 140 }], live, { id: 'demo' }, 5)
  assert.equal(next.at(-1).amount, 160)
  assert.equal(live.length, 1)
})

for (const result of ['sold', 'passed-in']) {
  test(result + ' cancels pending bids and blocks new ones', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const queue = createBidTimers('live')
    const bid = t.mock.fn()
    queue.schedule(bid, 50)
    queue.close(result)
    queue.schedule(bid, 10)
    t.mock.timers.tick(100)
    assert.equal(queue.ended(), true)
    assert.equal(bid.mock.callCount(), 0)
  })
}

test('cancelling one callback preserves the other bids', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const queue = createBidTimers('live')
  const bids = []
  const cancel = queue.schedule(() => bids.push(1), 5)
  queue.schedule(() => bids.push(2), 10)
  cancel()
  t.mock.timers.tick(20)
  assert.deepEqual(bids, [2])
})
