import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ShieldCountdown from '../src/components/deal/ShieldCountdown.tsx'

test('exchange countdown preserves seven and fourteen day risk boundaries', t => {
  const now = Date.UTC(2026, 0, 1)
  t.mock.method(Date, 'now', () => now)
  for (const [days, label] of [[14, 'Protected'], [13, 'At Risk'], [7, 'At Risk'], [6, 'Critical']]) {
    const deal = {
      createdAt: new Date(now - 86400000).toISOString(),
      exchangeTargetDate: new Date(now + days * 86400000).toISOString(),
      conditions: [],
    }
    const html = renderToStaticMarkup(createElement(ShieldCountdown, { deal }))
    assert.ok(html.includes('>' + label + '<'), days + ' days should be ' + label)
  }
})
