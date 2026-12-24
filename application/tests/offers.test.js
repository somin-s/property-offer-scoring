import test from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../src/app/api/offers/route'
import { getOffer, getOffersForListing } from '../src/lib/data/offers'
import { computeCredibilityScore } from '../src/lib/utils/credibility'
import { rankOffers } from '../src/lib/ai/offers'

const finance = { type: 'finance-ready', verifiedAt: '2026-01-01', verifier: 'Demo' }
const twice = [finance, { ...finance, verifier: 'Second' }]
const submit = (badges, listingId) => POST({
  json: async () => ({ listingId, price: 900000, badges, conditions: [] }),
})

test('one and two finance badges both score 40 and store the first badge only', async () => {
  for (const badges of [[finance], twice]) {
    assert.equal(computeCredibilityScore(badges, []), 40)
    const response = await submit(badges, 'listing-' + badges.length)
    assert.equal(response.status, 200)
    const offer = getOffer((await response.json()).id)
    assert.equal(offer.credibilityScore, 40)
    assert.deepEqual(offer.badges, [finance])
  }
  assert.equal(computeCredibilityScore([...twice, { type: 'deposit-proof' }], [{ type: 'finance' }]), 55)
})

test('invalid badge types fail before storage', async () => {
  for (const badges of [null, {}, [null], [{}], [finance, { type: 'unknown' }], [{ type: 'constructor' }], [{ type: ['finance-ready'] }]]) {
    assert.equal((await submit(badges, 'invalid')).status, 400)
  }
  assert.deepEqual(getOffersForListing('invalid'), [])
})

test('rejects incomplete badge metadata even on a duplicate, accepts demo form values', async () => {
  for (const badge of [
    { type: 'finance-ready' },
    { ...finance, verifier: '  ' },
    { ...finance, verifier: 1 },
    { ...finance, verifiedAt: null },
    { ...finance, verifiedAt: 'invalid' },
    { ...finance, verifiedAt: '2026-02-30' },
  ]) {
    assert.equal((await submit([badge], 'malformed')).status, 400)
    assert.equal((await submit([finance, badge], 'malformed')).status, 400)
  }
  assert.deepEqual(getOffersForListing('malformed'), [])
  const demo = { ...finance, verifier: 'Whitetail Platform (demo)', verifiedAt: new Date().toISOString() }
  const response = await submit([demo], 'demo')
  assert.equal(response.status, 200)
  assert.equal((await response.json()).credibilityScore, 40)
})

test('ranking prompt and fallback ignore duplicate badges in older offers', async t => {
  let prompt
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    prompt = JSON.parse(options.body).messages[1].content
    throw new Error('Offline fallback')
  })
  const offer = await (await submit(twice, 'rank')).json()
  const legacy = { ...offer, badges: twice, credibilityScore: 70 }
  const rival = { ...offer, id: 'rival', price: offer.price + 1 }
  const result = await rankOffers([legacy, rival], offer.price)
  const [first] = JSON.parse(prompt.split('Offers:')[1])
  assert.equal(first.badgeCount, 1)
  assert.equal(first.credibilityScore, 40)
  assert.equal(result.offers[1].aiRank, 1)
})
