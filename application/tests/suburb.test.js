import test from 'node:test'
import assert from 'node:assert/strict'
import { GET } from '../src/app/api/suburb/[slug]/route'

const get = slug => GET(new Request('http://localhost/api/suburb/' + slug), {
  params: Promise.resolve({ slug }),
})

test('Surry Hills returns suburb data', async () => {
  const response = await get('surry-hills')
  assert.equal(response.status, 200)
  const data = await response.json()
  assert.equal(data.slug, 'surry-hills')
  assert.equal(data.name, 'Surry Hills')
})

test('unknown suburb returns 404', async () => {
  assert.equal((await get('unknown')).status, 404)
})
