import {
  COMPLEXITY_LABELS,
  CONFIDENCE_LABELS,
  SEVERITY_LABELS,
} from '@/config/defaultSettings'
import { getQuestionById } from '@/config/questions'
import type { EstimationSettings } from '@/models/estimation'
import type { Project } from '@/models/project'
import type { EstimationBundle } from '@/services/estimationService'
import { formatAnswerForDisplay, getVisibleQuestions, isEmptyAnswer } from '@/utils/answers'
import { buildExportFilename } from '@/utils/filename'

function line(label: string, value: string): string {
  return `${label}${value ? ` ${value}` : ''}`
}

function section(title: string, underlineChar = '-'): string {
  return `${title}\n${underlineChar.repeat(title.length)}`
}

function bulletList(items: string[]): string {
  if (items.length === 0) return '(Ninguno)'
  return items.map((item, i) => `${i + 1}. ${item}`).join('\n')
}

function plainList(items: string[]): string {
  if (items.length === 0) return '(Ninguno)'
  return items.map((item) => `- ${item}`).join('\n')
}

export function generatePrerequirementTxt(
  project: Project,
  bundle: EstimationBundle,
  settings: EstimationSettings,
): string {
  const { info, answers, recordDetails } = project
  const { result, risks, pendingQuestions, assumptions, outOfScope } = bundle
  const criteria = project.acceptanceCriteria.filter((c) => c.selected)

  const visible = getVisibleQuestions(answers)
  const answerBlocks = visible
    .filter((q) => q.type !== 'criteria' && q.type !== 'record_details')
    .map((q) => {
      const value = answers[q.id]
      const display = isEmptyAnswer(value) ? 'Sin respuesta' : formatAnswerForDisplay(q.id, value)
      return `- ${q.text}\n  ${display}`
    })
    .join('\n')

  const recordsBlock =
    recordDetails.length > 0
      ? recordDetails
          .map((r) => {
            const parts = [
              `Tipo: ${r.recordTypeId}`,
              `Nombre: ${r.recordName || '(sin nombre)'}`,
            ]
            if (r.exampleIdOrUrl) parts.push(`Ejemplo/ID: ${r.exampleIdOrUrl}`)
            if (r.infoRead) parts.push(`Se lee: ${r.infoRead}`)
            if (r.infoWritten) parts.push(`Se crea/modifica: ${r.infoWritten}`)
            return parts.join('\n  ')
          })
          .join('\n\n')
      : formatAnswerForDisplay('records_types', answers.records_types || null)

  const phaseLines = result.phases
    .map((p) => `${p.label}: ${p.mostLikely} h (rango ${p.optimistic}–${p.pessimistic} h)`)
    .join('\n')

  const riskLines =
    risks.length === 0
      ? '(Ninguno identificado con la información actual)'
      : risks
          .map(
            (r) =>
              `- [${SEVERITY_LABELS[r.severity] ?? r.severity}] ${r.title}\n  ${r.explanation}\n  Respuesta relacionada: ${r.relatedAnswer}\n  Acción recomendada: ${r.recommendedAction}`,
          )
          .join('\n')

  const techLines =
    result.technicalComponents.length === 0
      ? '(Sin recomendaciones técnicas específicas)'
      : result.technicalComponents
          .map((t) => `- ${t.name}: ${t.reason}`)
          .join('\n')

  const estimateBlock = result.insufficientInformation
    ? `No existe información suficiente para emitir una estimación confiable.

Se recomienda realizar primero un análisis técnico de ${result.discoveryRecommendationHours?.min ?? settings.minimumDiscoveryHours}–${result.discoveryRecommendationHours?.max ?? settings.minimumDiscoveryHours + 2} horas.

Nivel de confianza: ${CONFIDENCE_LABELS[result.confidenceLabel]} (${result.confidenceScore}%)`
    : `${phaseLines}

Total estimado (rango): ${result.rangeLow}–${result.rangeHigh} horas
Valor esperado (PERT): ${result.threePoint.expected} horas
Buffer de riesgo aplicado: ${result.riskBufferPercent}% (${result.riskBufferHours} h)
Complejidad: ${COMPLEXITY_LABELS[result.complexityLevel]} (${result.complexityPoints} pts)
Nivel de confianza: ${CONFIDENCE_LABELS[result.confidenceLabel]} (${result.confidenceScore}%)`

  const parts = [
    'PREREQUERIMIENTO DE DESARROLLO NETSUITE',
    '=======================================',
    '',
    section('INFORMACIÓN GENERAL'),
    line('Título:', info.title || '(Sin título)'),
    line('Cliente:', info.clientName || '(No indicado)'),
    line('Consultor:', info.consultantName || settings.defaultConsultantName || '(No indicado)'),
    line('Fecha de reunión:', info.meetingDate || '(No indicada)'),
    line('Fecha de generación:', new Date().toISOString().slice(0, 10)),
    line('Fecha límite solicitada:', info.deadline || '(No indicada)'),
    '',
    section('OBJETIVO'),
    info.shortDescription || '(No especificado)',
    '',
    section('PROBLEMA ACTUAL'),
    info.businessProblem || '(No especificado)',
    '',
    section('RESULTADO ESPERADO'),
    info.desiredOutcome || '(No especificado)',
    '',
    section('USUARIOS'),
    result.summary.mainUsers.length
      ? plainList(result.summary.mainUsers)
      : formatAnswerForDisplay('users_who', answers.users_who ?? null),
    '',
    section('INICIO DEL PROCESO'),
    line('Qué inicia:', formatAnswerForDisplay('trigger_what', answers.trigger_what ?? null)),
    line('Cuándo:', formatAnswerForDisplay('trigger_when', answers.trigger_when ?? null)),
    '',
    section('REGISTROS INVOLUCRADOS'),
    recordsBlock,
    '',
    section('COMPORTAMIENTO ESPERADO'),
    result.summary.mainActions.length
      ? bulletList(result.summary.mainActions)
      : formatAnswerForDisplay('actions_required', answers.actions_required ?? null),
    '',
    section('VOLUMEN Y FRECUENCIA'),
    line('Volumen:', formatAnswerForDisplay('volume_records', answers.volume_records ?? null)),
    line('Frecuencia:', formatAnswerForDisplay('volume_frequency', answers.volume_frequency ?? null)),
    '',
    section('CONEXIONES EXTERNAS'),
    plainList(result.summary.externalDependencies),
    answers.external_direction
      ? line('Dirección:', formatAnswerForDisplay('external_direction', answers.external_direction))
      : '',
    '',
    section('DEPENDENCIAS'),
    line(
      'Personalizaciones:',
      formatAnswerForDisplay('custom_depends', answers.custom_depends ?? null),
    ),
    answers.custom_usage
      ? line('Detalle:', formatAnswerForDisplay('custom_usage', answers.custom_usage))
      : '',
    '',
    section('MANEJO DE ERRORES'),
    line('Si falla:', formatAnswerForDisplay('error_behavior', answers.error_behavior ?? null)),
    line('Duplicados:', formatAnswerForDisplay('error_duplicates', answers.error_duplicates ?? null)),
    '',
    section('PERMISOS Y SEGURIDAD'),
    line('Datos sensibles:', formatAnswerForDisplay('security_sensitive', answers.security_sensitive ?? null)),
    line('Quién accede:', formatAnswerForDisplay('security_who', answers.security_who ?? null)),
    '',
    section('CRITERIOS DE ACEPTACIÓN'),
    criteria.length ? bulletList(criteria.map((c) => c.text)) : '(Ninguno seleccionado)',
    '',
    section('PREGUNTAS PENDIENTES'),
    pendingQuestions.length ? plainList(pendingQuestions.map((p) => p.text)) : '(Ninguna)',
    '',
    section('CLASIFICACIÓN PRELIMINAR'),
    result.classificationLabels.join('\n') || '(Sin clasificar)',
    '',
    'Nota: la clasificación es orientativa y no definitiva.',
    '',
    section('ESTIMACIÓN PRELIMINAR'),
    estimateBlock,
    '',
    section('FACTORES APLICADOS'),
    plainList(result.factorsApplied),
    '',
    section('RIESGOS'),
    riskLines,
    '',
    section('SUPUESTOS'),
    plainList(assumptions.map((a) => a.text)),
    '',
    section('FUERA DE ALCANCE'),
    plainList(outOfScope),
  ]

  if (settings.includeTechnicalInExport) {
    parts.push(
      '',
      section('POSIBLE ENFOQUE TÉCNICO'),
      techLines,
      '',
      'Todas las recomendaciones técnicas deben ser validadas durante el análisis técnico.',
    )
  }

  if (info.additionalNotes?.trim()) {
    parts.push('', section('NOTAS ADICIONALES'), info.additionalNotes.trim())
  }

  parts.push(
    '',
    section('RESPUESTAS DEL CUESTIONARIO'),
    answerBlocks || '(Sin respuestas)',
    '',
    section('NOTA'),
    'Esta es una estimación preliminar basada en la información proporcionada.',
    'Debe ser validada por un desarrollador antes de comprometer fechas o costos.',
    'SuiteScope no garantiza tiempos ni costos; es una herramienta de apoyo al discovery.',
    '',
  )

  return parts.filter((p) => p !== undefined).join('\n')
}

export function downloadTextFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export function downloadPrerequirement(
  project: Project,
  bundle: EstimationBundle,
  settings: EstimationSettings,
): string {
  const content = generatePrerequirementTxt(project, bundle, settings)
  const filename = buildExportFilename(project.info.title)
  downloadTextFile(content, filename)
  return filename
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function getQuestionTitle(questionId: string): string {
  return getQuestionById(questionId)?.text ?? questionId
}
