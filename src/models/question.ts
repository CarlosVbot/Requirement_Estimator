/** Question option value used in answers and rules. */
export type AnswerValue = string | string[] | boolean | number | null

export type QuestionType =
  | 'single'
  | 'multi'
  | 'text'
  | 'textarea'
  | 'record_details'
  | 'criteria'
  | 'yes_no_unknown'

export interface QuestionOption {
  id: string
  label: string
  description?: string
  /** Marks this option as an uncertainty answer. */
  isUnknown?: boolean
  /** Marks affirmative external / dependency style answers. */
  isYes?: boolean
}

export interface QuestionCondition {
  questionId: string
  /**
   * Match when the answer equals this value, or includes it (for multi).
   * If `anyOf` is set, any matching value triggers the condition.
   */
  equals?: string
  anyOf?: string[]
  /** When true, show if answer is any non-unknown, non-empty value. */
  isAnswered?: boolean
  /** When true, show if any selected option is not the unknown option. */
  hasKnownSelection?: boolean
  /** When true, show if the answer includes any "yes-like" option. */
  hasYesSelection?: boolean
}

export interface QuestionDefinition {
  id: string
  sectionId: string
  type: QuestionType
  text: string
  helpText?: string
  example?: string
  tooltip?: string
  options?: QuestionOption[]
  /** Show only when all conditions match (AND). */
  showWhen?: QuestionCondition[]
  allowUnknown?: boolean
  required?: boolean
  multi?: boolean
  placeholder?: string
}

export interface SectionDefinition {
  id: string
  title: string
  description?: string
  order: number
}

export interface AnswerMap {
  [questionId: string]: AnswerValue
}

export interface RecordDetail {
  recordTypeId: string
  recordName: string
  exampleIdOrUrl?: string
  infoRead?: string
  infoWritten?: string
}

export interface AcceptanceCriterion {
  id: string
  text: string
  source: 'suggested' | 'custom'
  selected: boolean
}
