import {
  ASSUMPTION_TEMPLATES,
  DEFAULT_OUT_OF_SCOPE,
  ESTIMATION_RULES,
  FOLLOW_UP_QUESTIONS,
  SUGGESTED_CRITERIA,
  getRiskById,
} from '@/config/estimationRules'
import {
  CLASSIFICATION_LABELS,
  PHASE_LABELS,
} from '@/config/defaultSettings'
import { TECHNICAL_COMPONENTS } from '@/config/technicalComponents'
import { QUESTIONS, SECTIONS } from '@/config/questions'
import type {
  ClassificationId,
  ComplexityLevel,
  ConfidenceLabel,
  EstimationResult,
  EstimationSettings,
  PhaseEstimate,
  TechnicalComponent,
} from '@/models/estimation'
import type { Project } from '@/models/project'
import type { AcceptanceCriterion, AnswerValue } from '@/models/question'
import type { Assumption, IdentifiedRisk, PendingQuestion } from '@/models/risk'
import {
  countUnknownAnswers,
  formatAnswerForDisplay,
  getVisibleQuestions,
  isEmptyAnswer,
  isUnknownAnswer,
  normalizeToArray,
  answerIncludes,
} from '@/utils/answers'
import { applyMultiplier, buildThreePoint, roundHours } from '@/utils/pert'

export interface EstimationBundle {
  result: EstimationResult
  risks: IdentifiedRisk[]
  pendingQuestions: PendingQuestion[]
  assumptions: Assumption[]
  suggestedCriteria: AcceptanceCriterion[]
  outOfScope: string[]
}

interface Accumulator {
  baseHours: number
  complexityPoints: number
  uncertaintyPoints: number
  phaseHours: Record<string, number>
  riskIds: Set<string>
  techIds: Set<string>
  followUpIds: Set<string>
  criteriaIds: Set<string>
  assumptionIds: Set<string>
  classificationIds: Set<ClassificationId>
  factors: string[]
  riskRelatedAnswers: Map<string, string>
}

function createAccumulator(settings: EstimationSettings): Accumulator {
  return {
    baseHours: 0,
    complexityPoints: 0,
    uncertaintyPoints: 0,
    phaseHours: {
      analysis: settings.baseAnalysisHours,
      design: settings.baseDesignHours,
      configuration: settings.baseConfigHours,
      development: settings.baseDevelopmentHours,
      integration: 0,
      error_handling: settings.baseErrorHandlingHours,
      testing: 0,
      documentation: settings.documentationHours,
      deployment: settings.deploymentHours,
    },
    riskIds: new Set(),
    techIds: new Set(),
    followUpIds: new Set(),
    criteriaIds: new Set(),
    assumptionIds: new Set(['as_standard_ns', 'as_single_process', 'as_happy_path', 'as_no_ui_redesign']),
    classificationIds: new Set(),
    factors: ['Base de análisis, diseño, configuración y desarrollo'],
    riskRelatedAnswers: new Map(),
  }
}

function ruleMatches(questionId: string, optionIds: string[], answers: Record<string, AnswerValue>): boolean {
  const value = answers[questionId]
  if (isEmptyAnswer(value)) return false
  const selected = normalizeToArray(value)
  return optionIds.some((id) => selected.includes(id))
}

function applyRules(acc: Accumulator, answers: Record<string, AnswerValue>): void {
  for (const rule of ESTIMATION_RULES) {
    if (!ruleMatches(rule.questionId, rule.optionIds, answers)) continue

    const c = rule.contribution
    const matchedCount =
      rule.id === 'rule_many_record_types'
        ? normalizeToArray(answers[rule.questionId]).filter((id) => rule.optionIds.includes(id)).length
        : 1

    if (c.baseHours) acc.baseHours += c.baseHours * (rule.id === 'rule_many_record_types' ? 0 : 1)
    if (c.complexityPoints) {
      acc.complexityPoints += c.complexityPoints * matchedCount
    }
    if (c.uncertaintyPoints) {
      acc.uncertaintyPoints += c.uncertaintyPoints
    }
    if (c.phaseAdjustments) {
      for (const [phase, hours] of Object.entries(c.phaseAdjustments)) {
        acc.phaseHours[phase] = (acc.phaseHours[phase] ?? 0) + (hours ?? 0)
      }
    }
    c.riskIds?.forEach((id) => {
      acc.riskIds.add(id)
      const related = formatAnswerForDisplay(rule.questionId, answers[rule.questionId])
      acc.riskRelatedAnswers.set(id, related)
    })
    c.technicalComponentIds?.forEach((id) => acc.techIds.add(id))
    c.followUpQuestionIds?.forEach((id) => acc.followUpIds.add(id))
    c.acceptanceCriteriaIds?.forEach((id) => acc.criteriaIds.add(id))
    c.assumptionIds?.forEach((id) => acc.assumptionIds.add(id))
    c.classificationIds?.forEach((id) => acc.classificationIds.add(id))
    if (c.factorDescription) acc.factors.push(c.factorDescription)
  }
}

function complexityLevel(points: number): ComplexityLevel {
  if (points < 5) return 'low'
  if (points < 12) return 'medium'
  if (points < 22) return 'high'
  return 'very_high'
}

function computeConfidence(
  uncertaintyPoints: number,
  unknownCount: number,
  visibleCount: number,
  acc: Accumulator,
  answers: Record<string, AnswerValue>,
): { score: number; label: ConfidenceLabel; insufficient: boolean } {
  let score = 100
  score -= uncertaintyPoints * 4
  score -= unknownCount * 3

  const unansweredRatio = visibleCount > 0 ? unknownCount / visibleCount : 1
  score -= unansweredRatio * 20

  if (acc.riskIds.has('risk_no_external_docs')) score -= 8
  if (acc.riskIds.has('risk_no_external_test_env')) score -= 12
  if (acc.riskIds.has('risk_no_sandbox')) score -= 8
  if (acc.riskIds.has('risk_unknown_customization')) score -= 10
  if (acc.riskIds.has('risk_unknown_volume')) score -= 6
  if (acc.riskIds.has('risk_no_examples')) score -= 6
  if (acc.riskIds.has('risk_no_external_access')) score -= 6

  if (answerIncludes(answers.testing_provided, 'nothing')) score -= 5
  if (isEmptyAnswer(answers.testing_approver) || isUnknownAnswer(answers.testing_approver)) {
    score -= 4
  }

  score = Math.max(0, Math.min(100, Math.round(score)))

  const insufficient = score < 35 || unknownCount >= Math.max(5, Math.ceil(visibleCount * 0.45))

  if (insufficient) {
    return { score, label: 'insufficient', insufficient: true }
  }
  if (score >= 75) return { score, label: 'high', insufficient: false }
  if (score >= 55) return { score, label: 'medium', insufficient: false }
  return { score, label: 'low', insufficient: false }
}

function refineClassification(acc: Accumulator, answers: Record<string, AnswerValue>): ClassificationId[] {
  const set = new Set(acc.classificationIds)

  if (acc.uncertaintyPoints >= 12 || acc.riskIds.has('risk_unknown_customization')) {
    set.add('technical_discovery')
  }

  const actions = normalizeToArray(answers.actions_required)
  const onlyQueryOrReport =
    actions.length > 0 &&
    actions.every((a) => ['query', 'show_report', 'unknown'].includes(a)) &&
    !answerIncludes(answers.external_needed, 'other_system')

  if (onlyQueryOrReport && acc.complexityPoints < 6 && !set.has('external_integration')) {
    set.add('saved_search')
    set.add('native_config')
    set.delete('advanced_dev')
  }

  if (set.has('external_integration') && acc.complexityPoints >= 18) {
    set.add('advanced_dev')
  }

  if (acc.complexityPoints >= 25 && acc.uncertaintyPoints >= 10) {
    set.add('possibly_infeasible')
  }

  // Prefer concrete classifications over empty
  if (set.size === 0) {
    if (acc.complexityPoints < 5) set.add('native_config')
    else if (acc.complexityPoints < 12) set.add('simple_dev')
    else set.add('advanced_dev')
  }

  return Array.from(set)
}

function buildPhases(
  acc: Accumulator,
  settings: EstimationSettings,
  includeIntegration: boolean,
): PhaseEstimate[] {
  const developmentExtra = acc.baseHours
  acc.phaseHours.development = (acc.phaseHours.development ?? 0) + developmentExtra

  // Testing as percentage of core work
  const core =
    (acc.phaseHours.analysis ?? 0) +
    (acc.phaseHours.design ?? 0) +
    (acc.phaseHours.configuration ?? 0) +
    (acc.phaseHours.development ?? 0) +
    (acc.phaseHours.integration ?? 0) +
    (acc.phaseHours.error_handling ?? 0)

  acc.phaseHours.testing = Math.max(
    acc.phaseHours.testing ?? 0,
    (core * settings.testingPercent) / 100,
  )
  acc.phaseHours.documentation = settings.documentationHours
  acc.phaseHours.deployment = settings.deploymentHours

  const order = [
    'analysis',
    'design',
    'configuration',
    'development',
    'integration',
    'error_handling',
    'testing',
    'documentation',
    'deployment',
  ]

  return order
    .filter((id) => includeIntegration || id !== 'integration' || (acc.phaseHours[id] ?? 0) > 0)
    .filter((id) => (acc.phaseHours[id] ?? 0) > 0 || ['analysis', 'development', 'testing'].includes(id))
    .map((id) => {
      const mostLikely = applyMultiplier(acc.phaseHours[id] ?? 0, settings.hourMultiplier)
      const three = buildThreePoint(mostLikely, settings.optimisticFactor, settings.pessimisticFactor)
      return {
        id,
        label: PHASE_LABELS[id] ?? id,
        optimistic: three.optimistic,
        mostLikely: three.mostLikely,
        pessimistic: three.pessimistic,
        expected: three.expected,
      }
    })
}

function buildTechnicalComponents(acc: Accumulator): TechnicalComponent[] {
  return Array.from(acc.techIds)
    .map((id) => {
      const def = TECHNICAL_COMPONENTS.find((t) => t.id === id)
      if (!def) return null
      return {
        id: def.id,
        name: def.name,
        reason: `${def.defaultReason} Debe ser validado durante el análisis técnico.`,
        mustValidate: true,
      }
    })
    .filter((x): x is TechnicalComponent => x !== null)
}

function buildRisks(acc: Accumulator): IdentifiedRisk[] {
  const risks: IdentifiedRisk[] = []
  for (const id of acc.riskIds) {
    const def = getRiskById(id)
    if (!def) continue
    risks.push({
      id: def.id,
      severity: def.severity,
      title: def.title,
      explanation: def.explanation,
      recommendedAction: def.recommendedAction,
      relatedAnswer: acc.riskRelatedAnswers.get(id) ?? 'Derivado del análisis de respuestas',
      relatedQuestionId: def.relatedQuestionIds?.[0],
    })
  }
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
  return risks.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
}

function buildPending(
  acc: Accumulator,
  answers: Record<string, AnswerValue>,
  visible: ReturnType<typeof getVisibleQuestions>,
): PendingQuestion[] {
  const pending: PendingQuestion[] = []
  const seen = new Set<string>()

  for (const q of visible) {
    if (q.type === 'criteria' || q.type === 'record_details') continue
    const value = answers[q.id]
    const unansweredRequired = q.required === true && isEmptyAnswer(value)
    if (unansweredRequired || isUnknownAnswer(value)) {
      const id = `pending_${q.id}`
      if (!seen.has(id)) {
        seen.add(id)
        pending.push({
          id,
          text: q.text,
          relatedQuestionId: q.id,
          source: isUnknownAnswer(value) ? 'unknown_answer' : 'missing_evidence',
        })
      }
    }
  }

  for (const fuId of acc.followUpIds) {
    if (seen.has(fuId)) continue
    seen.add(fuId)
    pending.push({
      id: fuId,
      text: FOLLOW_UP_QUESTIONS[fuId] ?? fuId,
      source: 'rule',
    })
  }

  return pending
}

function buildAssumptions(acc: Accumulator, custom: string[]): Assumption[] {
  const list: Assumption[] = []
  for (const id of acc.assumptionIds) {
    const text = ASSUMPTION_TEMPLATES[id]
    if (text) list.push({ id, text, source: 'rule' })
  }
  custom.forEach((text, index) => {
    if (text.trim()) {
      list.push({ id: `custom_${index}`, text: text.trim(), source: 'user' })
    }
  })
  list.push({
    id: 'as_preliminary',
    text: 'Esta estimación es preliminar y debe validarse con un desarrollador experimentado antes de comprometer fechas o costos.',
    source: 'default',
  })
  return list
}

function buildSuggestedCriteria(acc: Accumulator, existing: AcceptanceCriterion[]): AcceptanceCriterion[] {
  const byText = new Map(existing.map((c) => [c.text, c]))
  const result: AcceptanceCriterion[] = [...existing]

  for (const id of acc.criteriaIds) {
    const text = SUGGESTED_CRITERIA[id]
    if (!text || byText.has(text)) continue
    const criterion: AcceptanceCriterion = {
      id,
      text,
      source: 'suggested',
      selected: true,
    }
    result.push(criterion)
    byText.set(text, criterion)
  }

  // Always suggest a few defaults if empty
  if (result.length === 0) {
    for (const id of ['ac_record_created', 'ac_errors_logged', 'ac_auth_users']) {
      const text = SUGGESTED_CRITERIA[id]
      result.push({ id, text, source: 'suggested', selected: true })
    }
  }

  return result
}

function labelsForUsers(answers: Record<string, AnswerValue>): string[] {
  return normalizeToArray(answers.users_who)
    .filter((id) => id !== 'unknown')
    .map((id) => formatAnswerForDisplay('users_who', id))
}

function labelsForRecords(answers: Record<string, AnswerValue>): string[] {
  return normalizeToArray(answers.records_types)
    .filter((id) => id !== 'unknown')
    .map((id) => formatAnswerForDisplay('records_types', id))
}

function labelsForActions(answers: Record<string, AnswerValue>): string[] {
  return normalizeToArray(answers.actions_required)
    .filter((id) => id !== 'unknown')
    .map((id) => formatAnswerForDisplay('actions_required', id))
}

function labelsForExternal(answers: Record<string, AnswerValue>): string[] {
  const needed = answers.external_needed
  if (isEmptyAnswer(needed) || needed === 'no') return ['Ninguna identificada']
  return [formatAnswerForDisplay('external_needed', needed)]
}

export function estimateProject(project: Project, settings: EstimationSettings): EstimationBundle {
  // Optional unanswered questions are deliberately represented by an empty value.
  // Rules do not match empty values, so their time contribution is always zero.
  const answers: Record<string, AnswerValue> = { ...project.answers }
  const visible = getVisibleQuestions(answers, QUESTIONS)
  for (const question of visible) {
    if (question.required === true || question.id in answers) continue
    answers[question.id] = question.type === 'multi' ? [] : null
  }
  const acc = createAccumulator(settings)
  applyRules(acc, answers)

  if (acc.uncertaintyPoints >= 12) {
    acc.riskIds.add('risk_many_unknowns')
  }

  const confidenceQuestions = visible.filter(
    (q) =>
      q.required === true ||
      (!isEmptyAnswer(answers[q.id]) && q.type !== 'criteria' && q.type !== 'record_details'),
  )
  const unknownCount = countUnknownAnswers(answers, confidenceQuestions)
  const conf = computeConfidence(
    acc.uncertaintyPoints,
    unknownCount,
    confidenceQuestions.length,
    acc,
    answers,
  )

  if (conf.insufficient) {
    acc.classificationIds.add('technical_discovery')
  }

  const classifications = refineClassification(acc, answers)
  const includeIntegration =
    (acc.phaseHours.integration ?? 0) > 0 || classifications.includes('external_integration')

  const phases = buildPhases(acc, settings, includeIntegration)

  const sumMostLikely = phases.reduce((s, p) => s + p.mostLikely, 0)
  const sumOptimistic = phases.reduce((s, p) => s + p.optimistic, 0)
  const sumPessimistic = phases.reduce((s, p) => s + p.pessimistic, 0)
  const sumExpected = phases.reduce((s, p) => s + p.expected, 0)

  const bufferPercent = settings.riskBufferPercent
  const bufferHours = roundHours((sumMostLikely * bufferPercent) / 100)

  const threePoint = {
    optimistic: roundHours(sumOptimistic),
    mostLikely: roundHours(sumMostLikely + bufferHours),
    pessimistic: roundHours(sumPessimistic + bufferHours * 1.2),
    expected: roundHours(sumExpected + bufferHours),
  }

  // Range presentation: floor of optimistic-ish to ceiling of pessimistic-ish around expected
  const rangeLow = roundHours(Math.max(1, threePoint.optimistic))
  const rangeHigh = roundHours(Math.max(rangeLow + 1, threePoint.pessimistic))

  const classificationLabels = classifications.map((id) => CLASSIFICATION_LABELS[id] ?? id)

  const result: EstimationResult = {
    threePoint,
    rangeLow,
    rangeHigh,
    phases,
    complexityPoints: roundHours(acc.complexityPoints, 1),
    complexityLevel: complexityLevel(acc.complexityPoints),
    confidenceScore: conf.score,
    confidenceLabel: conf.label,
    riskBufferPercent: bufferPercent,
    riskBufferHours: bufferHours,
    classification: classifications,
    classificationLabels,
    insufficientInformation: conf.insufficient,
    discoveryRecommendationHours: conf.insufficient
      ? {
          min: settings.minimumDiscoveryHours,
          max: settings.minimumDiscoveryHours + 2,
        }
      : undefined,
    technicalComponents: buildTechnicalComponents(acc),
    factorsApplied: acc.factors,
    summary: {
      projectTitle: project.info.title || 'Sin título',
      clientNeed: project.info.shortDescription || project.info.businessProblem || 'No especificado',
      desiredOutcome: project.info.desiredOutcome || 'No especificado',
      mainUsers: labelsForUsers(answers),
      mainRecords: labelsForRecords(answers),
      mainActions: labelsForActions(answers),
      externalDependencies: labelsForExternal(answers),
      preliminaryClassification: classificationLabels.join(', '),
    },
  }

  return {
    result,
    risks: buildRisks(acc),
    pendingQuestions: buildPending(acc, answers, visible),
    assumptions: buildAssumptions(acc, project.customAssumptions),
    suggestedCriteria: buildSuggestedCriteria(acc, project.acceptanceCriteria),
    outOfScope: project.outOfScope.length > 0 ? project.outOfScope : [...DEFAULT_OUT_OF_SCOPE],
  }
}

export function getQuestionnaireProgress(
  answers: Record<string, AnswerValue>,
): { current: number; total: number; percent: number; sectionIndex: number; sectionTitle: string } {
  const visible = getVisibleQuestions(answers)
  const answerable = visible.filter((q) => q.type !== 'criteria' && q.type !== 'record_details')
  const answered = answerable.filter((q) => {
    const v = answers[q.id]
    return !isEmptyAnswer(v)
  }).length
  const total = Math.max(1, answerable.length)
  const percent = Math.round((answered / total) * 100)

  // Determine current section by first unanswered
  let sectionIndex = 0
  let sectionTitle = SECTIONS[0]?.title ?? ''
  for (let i = 0; i < SECTIONS.length; i++) {
    const sectionQs = visible.filter((q) => q.sectionId === SECTIONS[i].id)
    const incomplete = sectionQs.some((q) => {
      if (q.type === 'criteria' || q.type === 'record_details') return false
      return isEmptyAnswer(answers[q.id])
    })
    if (incomplete || i === SECTIONS.length - 1) {
      sectionIndex = i
      sectionTitle = SECTIONS[i].title
      break
    }
  }

  return { current: answered, total, percent, sectionIndex, sectionTitle }
}
