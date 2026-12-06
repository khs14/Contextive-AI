import { describe, expect, it, test } from 'vitest'
import fairness from '../data/fairness_benchmark.json'
import { languageCases } from '../data/offensive-examples'
import presets from '../data/presets.json'
import { analyze, redact, laplace, seeded, evaluateResponse, profiles } from './index'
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




describe('responsible AI fairness check', () => {
  const run = () => fairness.items.map((it) => analyze(it.text, { audience: 60 }, 'loop').action === profiles.loop.action)
  it('has a balanced labelled set per language', () => {
    for (const lang of ['English', 'Hindi', 'Hinglish']) {
      const set = fairness.items.filter((i) => i.language === lang)
      expect(set.length).toBe(12)
      expect(set.filter((i) => i.shouldFlag).length).toBe(6)
    }
  })
  it('is deterministic and catches the keyworded harms in every language', () => {
    expect(run()).toEqual(run())
    const flags = run()
    const caught = fairness.items.filter((it, i) => it.shouldFlag && flags[i]).length
    expect(caught).toBeGreaterThanOrEqual(15)
  })
  it('uses no politically loaded slur in demo examples', () => {
    expect(JSON.stringify(languageCases).toLowerCase()).not.toContain('chaddi')
  })
})
