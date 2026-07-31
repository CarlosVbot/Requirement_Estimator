import type { EstimationSettings } from '@/models/estimation'

export const DEFAULT_SETTINGS: EstimationSettings = {
  hourMultiplier: 1,
  riskBufferPercent: 15,
  testingPercent: 25,
  documentationHours: 2,
  deploymentHours: 1.5,
  minimumDiscoveryHours: 4,
  optimisticFactor: 0.75,
  pessimisticFactor: 1.6,
  defaultConsultantName: '',
  includeTechnicalInExport: true,
  baseAnalysisHours: 2,
  baseDesignHours: 2,
  baseConfigHours: 1,
  baseDevelopmentHours: 4,
  baseErrorHandlingHours: 1,
}

export const PHASE_LABELS: Record<string, string> = {
  analysis: 'Análisis y aclaraciones',
  design: 'Diseño técnico',
  configuration: 'Configuración de NetSuite',
  development: 'Desarrollo',
  integration: 'Integración',
  error_handling: 'Manejo de errores',
  testing: 'Pruebas y correcciones',
  documentation: 'Documentación',
  deployment: 'Despliegue',
}

export const CLASSIFICATION_LABELS: Record<string, string> = {
  native_config: 'Configuración nativa',
  workflow: 'Workflow',
  saved_search: 'Búsqueda guardada o Workbook',
  simple_dev: 'Desarrollo sencillo',
  advanced_dev: 'Desarrollo avanzado',
  batch_processing: 'Procesamiento masivo',
  external_integration: 'Integración externa',
  technical_discovery: 'Investigación técnica necesaria',
  not_recommended: 'No recomendado',
  possibly_infeasible: 'Posiblemente inviable como fue solicitado',
}

export const CONFIDENCE_LABELS: Record<string, string> = {
  high: 'Alto',
  medium: 'Medio',
  low: 'Bajo',
  insufficient: 'Información insuficiente',
}

export const COMPLEXITY_LABELS: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  very_high: 'Muy alta',
}

export const SEVERITY_LABELS: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
}

export const MAX_RECENT_PROJECTS = 20
