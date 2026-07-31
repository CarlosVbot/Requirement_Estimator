import type { ThreePointEstimate } from '@/models/estimation'

/** PERT expected value: (O + 4M + P) / 6 */
export function pertExpected(optimistic: number, mostLikely: number, pessimistic: number): number {
  return (optimistic + 4 * mostLikely + pessimistic) / 6
}

export function buildThreePoint(
  mostLikely: number,
  optimisticFactor: number,
  pessimisticFactor: number,
): ThreePointEstimate {
  const safeMost = Math.max(0, mostLikely)
  const optimistic = Math.max(0.5, safeMost * optimisticFactor)
  const pessimistic = Math.max(optimistic, safeMost * pessimisticFactor)
  const expected = pertExpected(optimistic, safeMost, pessimistic)
  return {
    optimistic: roundHours(optimistic),
    mostLikely: roundHours(safeMost),
    pessimistic: roundHours(pessimistic),
    expected: roundHours(expected),
  }
}

export function roundHours(value: number, decimals = 1): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export function applyMultiplier(hours: number, multiplier: number): number {
  return roundHours(Math.max(0, hours * multiplier))
}
