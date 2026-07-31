import { describe, expect, it } from 'vitest'
import { applyMultiplier, buildThreePoint, pertExpected, roundHours } from './pert'

describe('pertExpected', () => {
  it('calculates PERT expected value', () => {
    expect(pertExpected(10, 20, 40)).toBeCloseTo((10 + 80 + 40) / 6, 5)
  })
})

describe('buildThreePoint', () => {
  it('applies optimistic and pessimistic factors', () => {
    const result = buildThreePoint(20, 0.75, 1.6)
    expect(result.mostLikely).toBe(20)
    expect(result.optimistic).toBe(15)
    expect(result.pessimistic).toBe(32)
    expect(result.expected).toBe(roundHours(pertExpected(15, 20, 32)))
  })

  it('never returns negative optimistic hours', () => {
    const result = buildThreePoint(0, 0.75, 1.6)
    expect(result.optimistic).toBeGreaterThanOrEqual(0.5)
  })
})

describe('settings multipliers', () => {
  it('applies hour multiplier', () => {
    expect(applyMultiplier(10, 1.5)).toBe(15)
    expect(applyMultiplier(10, 0.5)).toBe(5)
  })
})
