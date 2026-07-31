import type { AcceptanceCriterion, AnswerMap, RecordDetail } from './question'
import type { EstimationResult } from './estimation'

export type AppView =
  | 'welcome'
  | 'project-info'
  | 'questionnaire'
  | 'review'
  | 'results'
  | 'settings'
  | 'about'

export type ProjectStatus = 'draft' | 'reviewed' | 'estimated'

export interface ProjectInfo {
  title: string
  clientName: string
  consultantName: string
  meetingDate: string
  shortDescription: string
  businessProblem: string
  desiredOutcome: string
  deadline: string
  additionalNotes: string
}

export interface Project {
  id: string
  createdAt: string
  updatedAt: string
  status: ProjectStatus
  info: ProjectInfo
  answers: AnswerMap
  recordDetails: RecordDetail[]
  acceptanceCriteria: AcceptanceCriterion[]
  outOfScope: string[]
  customAssumptions: string[]
  /** Last generated estimation snapshot (optional). */
  lastEstimation?: EstimationResult | null
  currentSectionIndex: number
  currentQuestionIndex: number
}

export interface ProjectSummary {
  id: string
  title: string
  clientName: string
  updatedAt: string
  status: ProjectStatus
}

export interface StoredData {
  version: number
  projects: Project[]
  currentProjectId: string | null
  settings: import('./estimation').EstimationSettings
  theme: 'dark' | 'light'
}

export const STORAGE_VERSION = 1

export function createEmptyProjectInfo(): ProjectInfo {
  return {
    title: '',
    clientName: '',
    consultantName: '',
    meetingDate: new Date().toISOString().slice(0, 10),
    shortDescription: '',
    businessProblem: '',
    desiredOutcome: '',
    deadline: '',
    additionalNotes: '',
  }
}

export function createEmptyProject(partial?: Partial<Project>): Project {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    status: 'draft',
    info: createEmptyProjectInfo(),
    answers: {},
    recordDetails: [],
    acceptanceCriteria: [],
    outOfScope: [],
    customAssumptions: [],
    lastEstimation: null,
    currentSectionIndex: 0,
    currentQuestionIndex: 0,
    ...partial,
  }
}
