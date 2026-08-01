import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@/config/defaultSettings'
import { QUESTIONS } from '@/config/questions'
import { createEmptyProject } from '@/models/project'
import type { AnswerMap } from '@/models/question'
import { estimateProject } from './estimationService'

function projectWithAnswers(answers: AnswerMap, title = 'Caso de prueba') {
  return createEmptyProject({
    info: {
      title,
      clientName: 'Cliente Demo',
      consultantName: 'Consultor',
      meetingDate: '2026-07-31',
      shortDescription: 'Necesidad de prueba',
      businessProblem: 'Problema',
      desiredOutcome: 'Resultado',
      deadline: '',
      additionalNotes: '',
    },
    answers,
  })
}

describe('estimation scenarios', () => {
  it('treats unanswered optional questions as empty with no rule-based time', () => {
    const emptyProject = projectWithAnswers({})
    const explicitEmptyProject = projectWithAnswers(
      Object.fromEntries(
        QUESTIONS.map((question) => [
          question.id,
          question.type === 'multi' ? [] : null,
        ]),
      ),
    )

    const empty = estimateProject(emptyProject, DEFAULT_SETTINGS)
    const explicitEmpty = estimateProject(explicitEmptyProject, DEFAULT_SETTINGS)

    expect(empty.result.threePoint).toEqual(explicitEmpty.result.threePoint)
    expect(empty.result.complexityPoints).toBe(0)
    expect(empty.pendingQuestions).toEqual([])
  })

  it('1. simple saved search / report stays relatively low effort', () => {
    const project = projectWithAnswers(
      {
        users_who: ['group_role'],
        trigger_what: ['open_screen'],
        trigger_when: 'on_demand',
        records_types: ['sales_orders'],
        actions_required: ['query', 'show_report'],
        volume_records: 'lt_10',
        volume_frequency: 'few_month',
        external_needed: 'no',
        custom_depends: 'no',
        error_behavior: ['show_message'],
        error_duplicates: 'na',
        security_sensitive: ['no'],
        security_who: 'same_users',
        testing_provided: ['screenshots', 'expected_results'],
        testing_sandbox: 'yes',
        testing_data: 'yes',
        testing_approver: 'Sponsor',
        testing_confirm: 'Validar reporte',
      },
      'Búsqueda guardada simple',
    )

    const { result } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.rangeHigh).toBeLessThan(40)
    expect(result.complexityLevel === 'low' || result.complexityLevel === 'medium').toBe(true)
    expect(
      result.classification.some((c) =>
        ['saved_search', 'native_config', 'simple_dev'].includes(c),
      ),
    ).toBe(true)
    expect(result.insufficientInformation).toBe(false)
  })

  it('2. button that creates one record adds UI/dev complexity', () => {
    const project = projectWithAnswers({
      users_who: ['single_person'],
      trigger_what: ['press_button'],
      trigger_when: 'on_demand',
      records_types: ['customers'],
      actions_required: ['create', 'add_button'],
      volume_records: 'lt_10',
      volume_frequency: 'few_week',
      external_needed: 'no',
      custom_depends: 'no',
      error_behavior: ['show_message', 'save_error'],
      error_duplicates: 'yes',
      security_sensitive: ['no'],
      security_who: 'same_users',
      testing_provided: ['example_records'],
      testing_sandbox: 'yes',
      testing_data: 'yes',
    })

    const { result } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.technicalComponents.some((t) => t.id === 'client_script' || t.id === 'workflow_action')).toBe(
      true,
    )
    expect(result.rangeLow).toBeGreaterThan(5)
    expect(result.factorsApplied.some((f) => /botón/i.test(f))).toBe(true)
  })

  it('3. large scheduled process increases batch complexity', () => {
    const project = projectWithAnswers({
      users_who: ['automatic'],
      trigger_what: ['date_schedule'],
      trigger_when: 'daily',
      records_types: ['invoices', 'payments'],
      actions_required: ['bulk_update', 'calculate'],
      volume_records: '1000_10000',
      volume_frequency: 'month_end',
      external_needed: 'no',
      custom_depends: 'no',
      error_behavior: ['save_error', 'continue_others', 'retry'],
      error_duplicates: 'yes',
      security_sensitive: ['financial'],
      security_who: 'specific_roles',
      testing_provided: ['expected_results'],
      testing_sandbox: 'yes',
      testing_data: 'partial',
    })

    const { result, risks } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.classification).toContain('batch_processing')
    expect(result.technicalComponents.some((t) => t.id === 'map_reduce')).toBe(true)
    expect(risks.some((r) => r.id === 'risk_high_volume')).toBe(true)
    expect(result.complexityPoints).toBeGreaterThan(10)
  })

  it('4. external bidirectional integration adds integration effort and risks', () => {
    const project = projectWithAnswers({
      users_who: ['group_role'],
      trigger_what: ['receive_external'],
      trigger_when: 'immediate',
      records_types: ['customers', 'invoices'],
      actions_required: ['create', 'modify'],
      volume_records: '100_1000',
      volume_frequency: 'several_day',
      external_needed: 'other_system',
      external_direction: 'both',
      external_docs: 'no',
      external_test_env: 'no',
      external_access: 'no',
      external_similar: 'no',
      external_realtime: 'yes_immediate',
      external_no_response: 'retry',
      custom_depends: 'no',
      error_behavior: ['retry', 'save_error', 'send_email'],
      error_duplicates: 'yes',
      security_sensitive: ['financial', 'personal'],
      security_who: 'specific_roles',
      testing_provided: ['nothing'],
      testing_sandbox: 'yes',
      testing_data: 'no',
    })

    const { result, risks } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.classification).toContain('external_integration')
    expect(result.phases.some((p) => p.id === 'integration' && p.mostLikely > 0)).toBe(true)
    expect(risks.some((r) => r.id === 'risk_bidirectional')).toBe(true)
    expect(risks.some((r) => r.id === 'risk_no_external_docs')).toBe(true)
    expect(risks.some((r) => r.id === 'risk_no_external_test_env')).toBe(true)
    expect(result.rangeHigh).toBeGreaterThan(30)
  })

  it('5. many unknown answers reduce confidence and may mark insufficient info', () => {
    const project = projectWithAnswers({
      users_who: ['unknown'],
      trigger_what: ['unknown'],
      trigger_when: 'unknown',
      records_types: ['unknown'],
      actions_required: ['unknown'],
      volume_records: 'unknown',
      volume_frequency: 'unknown',
      external_needed: 'unknown',
      custom_depends: 'unknown',
      error_behavior: ['unknown'],
      error_duplicates: 'unknown',
      security_sensitive: ['unknown'],
      security_who: 'unknown',
      testing_provided: ['nothing'],
      testing_sandbox: 'unknown',
      testing_data: 'unknown',
    })

    const { result, pendingQuestions, risks } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.confidenceLabel === 'low' || result.confidenceLabel === 'insufficient').toBe(
      true,
    )
    expect(pendingQuestions.length).toBeGreaterThan(5)
    expect(result.insufficientInformation || result.confidenceScore < 55).toBe(true)
    expect(risks.some((r) => r.id === 'risk_many_unknowns' || r.id === 'risk_unknown_volume')).toBe(
      true,
    )
  })

  it('6. dependency on undocumented customization adds discovery and risk', () => {
    const project = projectWithAnswers({
      users_who: ['group_role'],
      trigger_what: ['modify_record'],
      trigger_when: 'immediate',
      records_types: ['custom_records'],
      actions_required: ['modify'],
      volume_records: '10_100',
      volume_frequency: 'few_week',
      external_needed: 'no',
      custom_depends: 'exists_unknown',
      custom_usage: ['undocumented', 'other_vendor', 'not_reviewed'],
      error_behavior: ['show_message'],
      error_duplicates: 'no',
      security_sensitive: ['no'],
      security_who: 'same_users',
      testing_provided: ['screenshots'],
      testing_sandbox: 'yes',
      testing_data: 'yes',
    })

    const { result, risks } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.classification).toContain('technical_discovery')
    expect(risks.some((r) => r.id === 'risk_unknown_customization')).toBe(true)
    expect(risks.some((r) => r.id === 'risk_undocumented_custom')).toBe(true)
    expect(result.factorsApplied.some((f) => /personalizaci/i.test(f))).toBe(true)
  })
})

describe('three-point estimate calculation', () => {
  it('produces optimistic <= mostLikely <= pessimistic ranges at total level', () => {
    const project = projectWithAnswers({
      users_who: ['single_person'],
      trigger_what: ['create_record'],
      trigger_when: 'immediate',
      records_types: ['items'],
      actions_required: ['create'],
      volume_records: '10_100',
      volume_frequency: 'few_week',
      external_needed: 'no',
      custom_depends: 'no',
      error_behavior: ['show_message'],
      error_duplicates: 'yes',
      security_sensitive: ['no'],
      security_who: 'same_users',
      testing_provided: ['example_records'],
      testing_sandbox: 'yes',
      testing_data: 'yes',
    })
    const { result } = estimateProject(project, DEFAULT_SETTINGS)
    expect(result.threePoint.optimistic).toBeLessThanOrEqual(result.threePoint.mostLikely)
    expect(result.threePoint.mostLikely).toBeLessThanOrEqual(result.threePoint.pessimistic)
    expect(result.rangeLow).toBeLessThanOrEqual(result.rangeHigh)
  })
})

describe('settings multipliers on estimation', () => {
  it('higher hour multiplier increases totals', () => {
    const answers: AnswerMap = {
      users_who: ['single_person'],
      trigger_what: ['press_button'],
      trigger_when: 'on_demand',
      records_types: ['customers'],
      actions_required: ['create'],
      volume_records: 'lt_10',
      volume_frequency: 'few_month',
      external_needed: 'no',
      custom_depends: 'no',
      error_behavior: ['show_message'],
      error_duplicates: 'no',
      security_sensitive: ['no'],
      security_who: 'same_users',
      testing_provided: ['screenshots'],
      testing_sandbox: 'yes',
      testing_data: 'yes',
    }
    const base = estimateProject(projectWithAnswers(answers), DEFAULT_SETTINGS)
    const scaled = estimateProject(projectWithAnswers(answers), {
      ...DEFAULT_SETTINGS,
      hourMultiplier: 2,
    })
    expect(scaled.result.threePoint.mostLikely).toBeGreaterThan(base.result.threePoint.mostLikely)
  })
})

describe('confidence calculation', () => {
  it('sandbox absence lowers confidence vs presence', () => {
    const shared: AnswerMap = {
      users_who: ['group_role'],
      trigger_what: ['modify_record'],
      trigger_when: 'immediate',
      records_types: ['invoices'],
      actions_required: ['modify'],
      volume_records: '10_100',
      volume_frequency: 'few_week',
      external_needed: 'no',
      custom_depends: 'no',
      error_behavior: ['show_message'],
      error_duplicates: 'no',
      security_sensitive: ['no'],
      security_who: 'same_users',
      testing_provided: ['screenshots'],
      testing_data: 'yes',
      testing_approver: 'Gerente',
    }
    const withSandbox = estimateProject(
      projectWithAnswers({ ...shared, testing_sandbox: 'yes' }),
      DEFAULT_SETTINGS,
    )
    const withoutSandbox = estimateProject(
      projectWithAnswers({ ...shared, testing_sandbox: 'no' }),
      DEFAULT_SETTINGS,
    )
    expect(withoutSandbox.result.confidenceScore).toBeLessThan(
      withSandbox.result.confidenceScore,
    )
  })
})
