import test from 'node:test'
import assert from 'node:assert/strict'
import { createBidTimers } from '../src/components/auction/bidTimers'
import { appendBid } from '../src/components/auction/appendBid'

test('delayed auction increments use the highest seed or intervening live bid', () => {
  const seed = [{ amount: 900000 }]
  const scripted = appendBid(seed, [], { id: 'script' }, 20000)
  assert.equal(scripted[0].amount, 920000)
  const live = [...scripted, { id: 'buyer', amount: 980000 }]
  const result = appendBid(seed, live, { id: 'counter' }, 15000)
  assert.equal(result.at(-1).amount, 995000)
  assert.equal(live.length, 2)
})

for (const result of ['sold', 'passed-in']) {
  test(result + ' freezes the price before a delayed counter', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const timers = createBidTimers('live')
    let price = 980000
    const counter = () => { price += 15000 }
    timers.schedule(counter, 8000)
    timers.schedule(counter, 9000)
    t.mock.timers.tick(7999)
    timers.close(result)
    assert.ok(timers.ended())
    timers.schedule(counter, 8000)
    t.mock.timers.tick(16000)
    assert.equal(price, 980000)
    assert.ok(createBidTimers(result).ended())
  })
}

test('cleanup cancels pending bids while live counters still fire once', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const timers = createBidTimers('live')
  const counter = t.mock.fn()
  timers.schedule(counter, 8000)
  t.mock.timers.tick(8000)
  assert.equal(counter.mock.callCount(), 1)
  timers.schedule(counter, 8000)
  timers.cancelAll()
  t.mock.timers.tick(8000)
  assert.equal(counter.mock.callCount(), 1)
})
