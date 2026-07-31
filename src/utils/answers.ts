import type { AnswerValue, QuestionCondition, QuestionDefinition } from '@/models/question'
import { QUESTIONS } from '@/config/questions'

const UNKNOWN_IDS = new Set(['unknown', 'undefined'])

export function normalizeToArray(value: AnswerValue): string[] {
  if (value === null || value === undefined || value === '') return []
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'boolean') return value ? ['yes'] : ['no']
  return [String(value)]
}

export function isUnknownAnswer(value: AnswerValue): boolean {
  const arr = normalizeToArray(value)
  if (arr.length === 0) return false
  return arr.every((v) => UNKNOWN_IDS.has(v) || v.toLowerCase() === 'no lo sé')
}

export function isEmptyAnswer(value: AnswerValue | undefined): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

export function answerIncludes(value: AnswerValue, optionId: string): boolean {
  return normalizeToArray(value).includes(optionId)
}

export function answerMatchesAny(value: AnswerValue, optionIds: string[]): boolean {
  const arr = normalizeToArray(value)
  return optionIds.some((id) => arr.includes(id))
}

function isYesLikeOption(questionId: string, optionId: string): boolean {
  const q = QUESTIONS.find((item) => item.id === questionId)
  const opt = q?.options?.find((o) => o.id === optionId)
  if (opt?.isYes) return true
  if (optionId === 'no' || optionId === 'unknown') return false
  if (optionId.startsWith('yes') || optionId.includes('yes_')) return true
  return false
}

export function evaluateCondition(
  condition: QuestionCondition,
  answers: Record<string, AnswerValue>,
): boolean {
  const value = answers[condition.questionId]

  if (condition.isAnswered) {
    return !isEmptyAnswer(value) && !isUnknownAnswer(value)
  }

  if (condition.hasKnownSelection) {
    const arr = normalizeToArray(value)
    return arr.some((id) => !UNKNOWN_IDS.has(id))
  }

  if (condition.hasYesSelection) {
    const arr = normalizeToArray(value)
    return arr.some((id) => isYesLikeOption(condition.questionId, id))
  }

  if (condition.equals !== undefined) {
    return answerIncludes(value, condition.equals)
  }

  if (condition.anyOf) {
    return answerMatchesAny(value, condition.anyOf)
  }

  return !isEmptyAnswer(value)
}

export function isQuestionVisible(
  question: QuestionDefinition,
  answers: Record<string, AnswerValue>,
): boolean {
  if (!question.showWhen || question.showWhen.length === 0) return true
  return question.showWhen.every((c) => evaluateCondition(c, answers))
}

export function getVisibleQuestions(
  answers: Record<string, AnswerValue>,
  questions: QuestionDefinition[] = QUESTIONS,
): QuestionDefinition[] {
  return questions.filter((q) => isQuestionVisible(q, answers))
}

export function getOptionLabel(questionId: string, optionId: string): string {
  const q = QUESTIONS.find((item) => item.id === questionId)
  const opt = q?.options?.find((o) => o.id === optionId)
  return opt?.label ?? optionId
}

export function formatAnswerForDisplay(questionId: string, value: AnswerValue): string {
  if (isEmptyAnswer(value)) return 'Sin respuesta'
  if (typeof value === 'string' && !QUESTIONS.find((q) => q.id === questionId)?.options) {
    return value
  }
  const ids = normalizeToArray(value)
  return ids.map((id) => getOptionLabel(questionId, id)).join('; ')
}

export function countUnknownAnswers(
  answers: Record<string, AnswerValue>,
  visibleQuestions: QuestionDefinition[],
): number {
  let count = 0
  for (const q of visibleQuestions) {
    if (q.type === 'criteria' || q.type === 'record_details') continue
    const value = answers[q.id]
    if (isEmptyAnswer(value) || isUnknownAnswer(value)) count += 1
  }
  return count
}
