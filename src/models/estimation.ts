export type ConfidenceLabel = 'high' | 'medium' | 'low' | 'insufficient'

export type ComplexityLevel = 'low' | 'medium' | 'high' | 'very_high'

export type ClassificationId =
  | 'native_config'
  | 'workflow'
  | 'saved_search'
  | 'simple_dev'
  | 'advanced_dev'
  | 'batch_processing'
  | 'external_integration'
  | 'technical_discovery'
  | 'not_recommended'
  | 'possibly_infeasible'

export interface PhaseEstimate {
  id: string
  label: string
  optimistic: number
  mostLikely: number
  pessimistic: number
  expected: number
}

export interface ThreePointEstimate {
  optimistic: number
  mostLikely: number
  pessimistic: number
  expected: number
}

export interface TechnicalComponent {
  id: string
  name: string
  reason: string
  mustValidate: boolean
}

export interface EstimationResult {
  threePoint: ThreePointEstimate
  rangeLow: number
  rangeHigh: number
  phases: PhaseEstimate[]
  complexityPoints: number
  complexityLevel: ComplexityLevel
  confidenceScore: number
  confidenceLabel: ConfidenceLabel
  riskBufferPercent: number
  riskBufferHours: number
  classification: ClassificationId[]
  classificationLabels: string[]
  insufficientInformation: boolean
  discoveryRecommendationHours?: { min: number; max: number }
  technicalComponents: TechnicalComponent[]
  factorsApplied: string[]
  summary: ExecutiveSummary
}

export interface ExecutiveSummary {
  projectTitle: string
  clientNeed: string
  desiredOutcome: string
  mainUsers: string[]
  mainRecords: string[]
  mainActions: string[]
  externalDependencies: string[]
  preliminaryClassification: string
}

export interface EffortContribution {
  baseHours?: number
  complexityPoints?: number
  uncertaintyPoints?: number
  phaseAdjustments?: Partial<Record<string, number>>
  riskIds?: string[]
  technicalComponentIds?: string[]
  followUpQuestionIds?: string[]
  acceptanceCriteriaIds?: string[]
  assumptionIds?: string[]
  classificationIds?: ClassificationId[]
  factorDescription?: string
}

export interface EstimationSettings {
  hourMultiplier: number
  riskBufferPercent: number
  testingPercent: number
  documentationHours: number
  deploymentHours: number
  minimumDiscoveryHours: number
  optimisticFactor: number
  pessimisticFactor: number
  defaultConsultantName: string
  includeTechnicalInExport: boolean
  baseAnalysisHours: number
  baseDesignHours: number
  baseConfigHours: number
  baseDevelopmentHours: number
  baseErrorHandlingHours: number
}
