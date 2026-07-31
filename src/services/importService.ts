import { DEFAULT_SETTINGS } from '@/config/defaultSettings'
import type { EstimationSettings } from '@/models/estimation'
import {
  createEmptyProject,
  createEmptyProjectInfo,
  type Project,
  type ProjectInfo,
} from '@/models/project'
import type { AcceptanceCriterion, AnswerMap, RecordDetail } from '@/models/question'

export interface ImportResult {
  ok: boolean
  project?: Project
  errors: string[]
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function sanitizeInfo(raw: unknown): ProjectInfo {
  const base = createEmptyProjectInfo()
  if (!isObject(raw)) return base
  return {
    title: asString(raw.title).slice(0, 200),
    clientName: asString(raw.clientName).slice(0, 200),
    consultantName: asString(raw.consultantName).slice(0, 200),
    meetingDate: asString(raw.meetingDate).slice(0, 40),
    shortDescription: asString(raw.shortDescription).slice(0, 2000),
    businessProblem: asString(raw.businessProblem).slice(0, 4000),
    desiredOutcome: asString(raw.desiredOutcome).slice(0, 4000),
    deadline: asString(raw.deadline).slice(0, 40),
    additionalNotes: asString(raw.additionalNotes).slice(0, 4000),
  }
}

function sanitizeAnswers(raw: unknown): AnswerMap {
  if (!isObject(raw)) return {}
  const result: AnswerMap = {}
  for (const [key, value] of Object.entries(raw)) {
    if (typeof key !== 'string' || key.length > 100) continue
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value === null
    ) {
      result[key] = value
    } else if (Array.isArray(value)) {
      result[key] = value
        .filter((v) => typeof v === 'string' || typeof v === 'number')
        .map(String)
        .slice(0, 50)
    }
  }
  return result
}

function sanitizeRecordDetails(raw: unknown): RecordDetail[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isObject)
    .slice(0, 50)
    .map((item) => ({
      recordTypeId: asString(item.recordTypeId).slice(0, 100),
      recordName: asString(item.recordName).slice(0, 200),
      exampleIdOrUrl: asString(item.exampleIdOrUrl).slice(0, 500),
      infoRead: asString(item.infoRead).slice(0, 1000),
      infoWritten: asString(item.infoWritten).slice(0, 1000),
    }))
}

function sanitizeCriteria(raw: unknown): AcceptanceCriterion[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isObject)
    .slice(0, 100)
    .map((item, index): AcceptanceCriterion => ({
      id: asString(item.id, `criterion_${index}`).slice(0, 100),
      text: asString(item.text).slice(0, 500),
      source: item.source === 'custom' ? 'custom' : 'suggested',
      selected: item.selected !== false,
    }))
    .filter((c) => c.text.trim().length > 0)
}

function sanitizeStringArray(raw: unknown, max = 50): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((v) => typeof v === 'string')
    .map((v) => (v as string).slice(0, 500))
    .slice(0, max)
}

/**
 * Parse and validate a SuiteScope project JSON export.
 * Rejects unexpected shapes and strips unsafe fields.
 */
export function parseProjectJson(rawText: string): ImportResult {
  const errors: string[] = []
  let parsed: unknown

  try {
    parsed = JSON.parse(rawText)
  } catch {
    return { ok: false, errors: ['El archivo no contiene JSON válido.'] }
  }

  // Support wrapped export { type, version, project } or bare project
  let projectRaw: unknown = parsed
  if (isObject(parsed) && isObject(parsed.project)) {
    projectRaw = parsed.project
  }

  if (!isObject(projectRaw)) {
    return { ok: false, errors: ['La estructura del proyecto no es un objeto válido.'] }
  }

  if (projectRaw.info !== undefined && !isObject(projectRaw.info)) {
    errors.push('El campo "info" debe ser un objeto.')
  }

  if (errors.length) return { ok: false, errors }

  const now = new Date().toISOString()
  const project = createEmptyProject({
    id: crypto.randomUUID(), // always new id on import to avoid collisions
    createdAt: asString(projectRaw.createdAt, now),
    updatedAt: now,
    status:
      projectRaw.status === 'reviewed' || projectRaw.status === 'estimated'
        ? projectRaw.status
        : 'draft',
    info: sanitizeInfo(projectRaw.info),
    answers: sanitizeAnswers(projectRaw.answers),
    recordDetails: sanitizeRecordDetails(projectRaw.recordDetails),
    acceptanceCriteria: sanitizeCriteria(projectRaw.acceptanceCriteria),
    outOfScope: sanitizeStringArray(projectRaw.outOfScope),
    customAssumptions: sanitizeStringArray(projectRaw.customAssumptions),
    lastEstimation: null,
    currentSectionIndex:
      typeof projectRaw.currentSectionIndex === 'number'
        ? Math.max(0, Math.min(20, projectRaw.currentSectionIndex))
        : 0,
    currentQuestionIndex:
      typeof projectRaw.currentQuestionIndex === 'number'
        ? Math.max(0, Math.min(100, projectRaw.currentQuestionIndex))
        : 0,
  })

  if (!project.info.title.trim() && Object.keys(project.answers).length === 0) {
    errors.push('El proyecto importado no tiene título ni respuestas útiles.')
    return { ok: false, errors }
  }

  return { ok: true, project, errors: [] }
}

export function serializeProjectForExport(project: Project): string {
  const payload = {
    type: 'suitescope-project',
    version: 1,
    exportedAt: new Date().toISOString(),
    project: {
      ...project,
      lastEstimation: null, // keep export lighter and recompute on import
    },
  }
  return JSON.stringify(payload, null, 2)
}

export function sanitizeSettings(raw: unknown): EstimationSettings {
  const base = { ...DEFAULT_SETTINGS }
  if (!isObject(raw)) return base

  const num = (key: keyof EstimationSettings, min: number, max: number) => {
    const v = raw[key]
    if (typeof v !== 'number' || Number.isNaN(v)) return base[key] as number
    return Math.min(max, Math.max(min, v))
  }

  return {
    hourMultiplier: num('hourMultiplier', 0.1, 5),
    riskBufferPercent: num('riskBufferPercent', 0, 100),
    testingPercent: num('testingPercent', 0, 100),
    documentationHours: num('documentationHours', 0, 40),
    deploymentHours: num('deploymentHours', 0, 40),
    minimumDiscoveryHours: num('minimumDiscoveryHours', 1, 40),
    optimisticFactor: num('optimisticFactor', 0.3, 1),
    pessimisticFactor: num('pessimisticFactor', 1, 3),
    defaultConsultantName: asString(raw.defaultConsultantName).slice(0, 200),
    includeTechnicalInExport: raw.includeTechnicalInExport !== false,
    baseAnalysisHours: num('baseAnalysisHours', 0, 40),
    baseDesignHours: num('baseDesignHours', 0, 40),
    baseConfigHours: num('baseConfigHours', 0, 40),
    baseDevelopmentHours: num('baseDevelopmentHours', 0, 80),
    baseErrorHandlingHours: num('baseErrorHandlingHours', 0, 40),
  }
}
