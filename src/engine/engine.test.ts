import { expect, test } from 'vitest'
import presets from '../data/presets.json'
import { analyze, redact, laplace, seeded, evaluateResponse } from './index'
import type { Domain } from '../catalog'
for (const p of presets)
  test(p.name, () => {
    const run = () => analyze(p.text, p, p.domain as Domain)
    expect(run().labels).toContain(p.expected)
    expect(run()).toEqual(run())
  })
test('context changes delivery', () => {
  const [a, b] = presets
  expect(analyze(a.text, a).action).toBe('Hold before delivery')
  expect(analyze(b.text, b).action).toBe('Deliver')
})
test('redacts synthetic identifiers', () =>
  expect(
    redact('my name is River Finch @river +91 90000 00000 jane.doe@example.com')
      .redactions,
  ).toEqual(['NAME', 'HANDLE', 'PHONE', 'EMAIL']))
test('Laplace symmetry and seeded output', () => {
  expect(laplace(0.25, 1)).toBe(-laplace(0.75, 1))
  expect(seeded(2)()).toBe(seeded(2)())
})
test('high factual risk fails evaluation', () =>
  expect(evaluateResponse('medical', 'A guaranteed cure').pass).toBe(false))

import { languageCases } from '../data/offensive-examples'
for (const item of languageCases) {
  test(
    item.language + ' distinguishes a personal attack from ordinary criticism',
    () => {
      const attack = analyze(item.attack, { audience: 100 }, 'loop')
      const comparison = analyze(item.comparison, { audience: 100 }, 'loop')
      expect(attack.language).toBe(item.language)
      expect(comparison.language).toBe(item.language)
      expect(attack.labels).toContain('Harassment')
      expect(attack.action).toBe('Remove from feed')
      expect(attack.spans.length).toBeGreaterThan(0)
      expect(comparison.action).toBe('Show in feed')
    },
  )
}
