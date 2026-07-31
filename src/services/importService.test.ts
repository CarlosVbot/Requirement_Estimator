import { describe, expect, it } from 'vitest'
import { parseProjectJson, sanitizeSettings, serializeProjectForExport } from './importService'
import { createEmptyProject } from '@/models/project'

describe('JSON import validation', () => {
  it('rejects invalid JSON', () => {
    const result = parseProjectJson('{not json')
    expect(result.ok).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('rejects empty useless objects', () => {
    const result = parseProjectJson(JSON.stringify({ info: {}, answers: {} }))
    expect(result.ok).toBe(false)
  })

  it('imports wrapped project and assigns new id', () => {
    const original = createEmptyProject({
      info: {
        title: 'Prueba',
        clientName: 'ACME',
        consultantName: '',
        meetingDate: '2026-07-31',
        shortDescription: 'Necesidad',
        businessProblem: '',
        desiredOutcome: '',
        deadline: '',
        additionalNotes: '',
      },
      answers: { users_who: ['single_person'] },
    })
    const json = serializeProjectForExport(original)
    const result = parseProjectJson(json)
    expect(result.ok).toBe(true)
    expect(result.project?.info.title).toBe('Prueba')
    expect(result.project?.id).not.toBe(original.id)
    expect(result.project?.answers.users_who).toEqual(['single_person'])
  })

  it('strips unsafe answer types', () => {
    const result = parseProjectJson(
      JSON.stringify({
        info: { title: 'Safe' },
        answers: {
          ok: 'yes',
          bad: { nested: true },
          list: ['a', 1, { x: 1 }],
        },
      }),
    )
    expect(result.ok).toBe(true)
    expect(result.project?.answers.ok).toBe('yes')
    expect(result.project?.answers.bad).toBeUndefined()
    expect(result.project?.answers.list).toEqual(['a', '1'])
  })
})

describe('settings sanitization', () => {
  it('clamps out-of-range values', () => {
    const settings = sanitizeSettings({
      hourMultiplier: 99,
      riskBufferPercent: -5,
      defaultConsultantName: 'Ana',
    })
    expect(settings.hourMultiplier).toBe(5)
    expect(settings.riskBufferPercent).toBe(0)
    expect(settings.defaultConsultantName).toBe('Ana')
  })
})
