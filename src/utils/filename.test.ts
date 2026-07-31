import { describe, expect, it } from 'vitest'
import { buildExportFilename, sanitizeFilenamePart } from './filename'

describe('sanitizeFilenamePart', () => {
  it('removes accents and unsafe characters', () => {
    expect(sanitizeFilenamePart('Órdenes de Compra!!')).toBe('ordenes-de-compra')
  })

  it('falls back when empty', () => {
    expect(sanitizeFilenamePart('@@@')).toBe('proyecto')
  })
})

describe('buildExportFilename', () => {
  it('includes suitescope prefix and date', () => {
    const date = new Date('2026-07-31T12:00:00Z')
    expect(buildExportFilename('Órdenes compra', date)).toBe(
      'suitescope-ordenes-compra-2026-07-31.txt',
    )
  })
})
