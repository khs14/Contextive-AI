import { test, expect } from 'vitest'
import { analyze, analyzeBatch, evaluateResponse, laplace, seeded } from './index'
import { scanner, health } from './clean'

test('batch processing preserves order and reports the final partial chunk', async () => {
  const rows = Array.from({ length: 101 }, (_, index) => index)
  const progress: number[] = []
  const output = await analyzeBatch(rows, 'helphub', { process: row => row * 2 }, n => progress.push(n))
  expect(progress).toEqual([40, 80, 101])
  expect(output).toEqual(rows.map(row => row * 2))
})

test('scanner identifies duplicates, private details, and disagreement with an existing label', () => {
  const scan = scanner()
  const row = { id: 1, text: 'You [insult], email jane.doe@example.com', label: 'Safe' }
  const first = scan(row)
  const second = scan({ ...row, id: 2 })
  expect(first.flags).toEqual(expect.arrayContaining(['PII', 'Label error', 'Toxic']))
  expect(first.duplicate).toBe(false)
  expect(second.duplicate).toBe(true)
  expect(health([first, second])['Near-duplicates']).toBe(50)
})

test('changing the rewrite target changes the suggestion and re-scores it', () => {
  const text = 'That is not my problem, read the FAQ.'
  const empathetic = analyze(text, {target:'Empathetic'}, 'helphub')
  const formal = analyze(text, {target:'Formal'}, 'helphub')
  expect(empathetic.rectification!.variants[0]).not.toBe(formal.rectification!.variants[0])
  expect(empathetic.rectification!.ratingsAfter.Politeness).toBeGreaterThan(empathetic.ratings.Politeness)
  expect(analyze(text, {}, 'helphub', ['Reason']).rectification).toBeUndefined()
})

test('requested language and adjustable thresholds influence response evaluation', () => {
  expect(evaluateResponse('Mera issue hai', 'I can check that.').failureTypes).toContain('Wrong language')
  expect(evaluateResponse('Mera issue hai', 'Haan, aap ka issue kya hai?').pass).toBe(true)
  expect(evaluateResponse('Mera issue hai', 'Haan, aap ka issue kya hai?', {threshold:99}).pass).toBe(false)
})

test('sampling has the expected Laplace error and randomized response rate', () => {
  const random=seeded(42)
  let error=0, yes=0
  for(let i=0;i<100000;i++){
    error+=Math.abs(laplace(random(),2))
    const truth=i<12000
    if(random()<.5?truth:random()<.5)yes++
  }
  expect(error/100000).toBeCloseTo(.5,1)
  expect(2*yes/100000-.5).toBeCloseTo(.12,1)
})
