import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './model.ts'

test('duplicate evidence counts once', () => {
  const badge = { type: 'finance-ready' }
  assert.equal(model.computeCredibilityScore([badge, badge], ['inspection']), 30)
})

test('removing the last condition adds ten points', () => {
  const badges = Object.keys(model.BADGE_POINTS).map(type => ({ type }))
  assert.equal(model.computeCredibilityScore(badges, ['finance']), 90)
  assert.equal(model.computeCredibilityScore(badges, []), 100)
})

test('empty conditional offer starts at zero', () => {
  assert.equal(model.computeCredibilityScore([], ['finance']), 0)
})
