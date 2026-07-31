export type RiskSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface RiskDefinition {
  id: string
  severity: RiskSeverity
  title: string
  explanation: string
  recommendedAction: string
  /** Question ids that typically trigger this risk. */
  relatedQuestionIds?: string[]
}

export interface IdentifiedRisk {
  id: string
  severity: RiskSeverity
  title: string
  explanation: string
  recommendedAction: string
  relatedAnswer: string
  relatedQuestionId?: string
}

export interface PendingQuestion {
  id: string
  text: string
  relatedQuestionId?: string
  source: 'unknown_answer' | 'rule' | 'missing_evidence'
}

export interface Assumption {
  id: string
  text: string
  source: 'default' | 'rule' | 'user'
}
