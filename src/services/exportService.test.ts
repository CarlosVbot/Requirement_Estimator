import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@/config/defaultSettings'
import { createEmptyProject } from '@/models/project'
import { estimateProject } from './estimationService'
import { generatePrerequirementTxt } from './exportService'

describe('TXT generation', () => {
  it('generates Spanish prerequirement with UTF-8 friendly content', () => {
    const project = createEmptyProject({
      info: {
        title: 'Órdenes de compra',
        clientName: 'Compañía Ágil',
        consultantName: 'María',
        meetingDate: '2026-07-31',
        shortDescription: 'Automatizar notificaciones',
        businessProblem: 'Proceso manual',
        desiredOutcome: 'Notificación automática',
        deadline: '',
        additionalNotes: '',
      },
      answers: {
        users_who: ['group_role'],
        trigger_what: ['press_button'],
        trigger_when: 'on_demand',
        records_types: ['purchase_orders'],
        actions_required: ['create', 'send_email'],
        volume_records: 'lt_10',
        volume_frequency: 'few_week',
        external_needed: 'no',
        custom_depends: 'no',
        error_behavior: ['show_message'],
        error_duplicates: 'yes',
        security_sensitive: ['no'],
        security_who: 'specific_roles',
        testing_provided: ['screenshots'],
        testing_sandbox: 'yes',
        testing_data: 'yes',
      },
    })

    const bundle = estimateProject(project, DEFAULT_SETTINGS)
    const txt = generatePrerequirementTxt(project, bundle, DEFAULT_SETTINGS)

    expect(txt).toContain('PREREQUERIMIENTO DE DESARROLLO NETSUITE')
    expect(txt).toContain('Órdenes de compra')
    expect(txt).toContain('Compañía Ágil')
    expect(txt).toContain('ESTIMACIÓN PRELIMINAR')
    expect(txt).toContain('estimación preliminar')
    expect(txt).toContain('NOTA')
  })
})
