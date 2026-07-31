import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '@/config/questions'
import {
  evaluateCondition,
  getVisibleQuestions,
  isQuestionVisible,
  isUnknownAnswer,
} from './answers'

describe('conditional branching', () => {
  it('hides external follow-ups when no external connection', () => {
    const answers = { external_needed: 'no' }
    const direction = QUESTIONS.find((q) => q.id === 'external_direction')!
    expect(isQuestionVisible(direction, answers)).toBe(false)
  })

  it('shows external follow-ups when external connection is yes', () => {
    const answers = { external_needed: 'other_system' }
    const direction = QUESTIONS.find((q) => q.id === 'external_direction')!
    expect(isQuestionVisible(direction, answers)).toBe(true)
  })

  it('shows role follow-up for multiple roles', () => {
    const answers = { users_who: ['multiple_roles'] }
    const q = QUESTIONS.find((q) => q.id === 'users_same_actions')!
    expect(isQuestionVisible(q, answers)).toBe(true)
  })

  it('evaluates hasYesSelection for customization dependencies', () => {
    expect(
      evaluateCondition(
        { questionId: 'custom_depends', hasYesSelection: true },
        { custom_depends: 'exists_unknown' },
      ),
    ).toBe(true)
    expect(
      evaluateCondition(
        { questionId: 'custom_depends', hasYesSelection: true },
        { custom_depends: 'no' },
      ),
    ).toBe(false)
  })

  it('returns only visible questions', () => {
    const visible = getVisibleQuestions({ external_needed: 'no' })
    expect(visible.some((q) => q.id === 'external_docs')).toBe(false)
    expect(visible.some((q) => q.id === 'external_needed')).toBe(true)
  })
})

describe('unknown-answer handling', () => {
  it('detects unknown option ids', () => {
    expect(isUnknownAnswer('unknown')).toBe(true)
    expect(isUnknownAnswer(['unknown'])).toBe(true)
    expect(isUnknownAnswer('yes')).toBe(false)
  })
})
