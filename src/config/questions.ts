import type { QuestionDefinition, SectionDefinition } from '@/models/question'

export const SECTIONS: SectionDefinition[] = [
  {
    id: 'users',
    title: 'Usuarios',
    description: 'Quién interactuará con la solución.',
    order: 1,
  },
  {
    id: 'trigger',
    title: 'Inicio del proceso',
    description: 'Qué dispara la solución y cuándo debe ejecutarse.',
    order: 2,
  },
  {
    id: 'records',
    title: 'Registros de NetSuite',
    description: 'Qué información de NetSuite se utiliza.',
    order: 3,
  },
  {
    id: 'actions',
    title: 'Acciones requeridas',
    description: 'Qué debe hacer la solución.',
    order: 4,
  },
  {
    id: 'volume',
    title: 'Volumen',
    description: 'Cantidad de registros y frecuencia.',
    order: 5,
  },
  {
    id: 'external',
    title: 'Conexiones externas',
    description: 'Integraciones fuera de NetSuite.',
    order: 6,
  },
  {
    id: 'customizations',
    title: 'Personalizaciones existentes',
    description: 'Dependencias de desarrollos previos.',
    order: 7,
  },
  {
    id: 'errors',
    title: 'Manejo de errores',
    description: 'Comportamiento ante fallos y duplicados.',
    order: 8,
  },
  {
    id: 'security',
    title: 'Seguridad y permisos',
    description: 'Datos sensibles y quién puede operar.',
    order: 9,
  },
  {
    id: 'testing',
    title: 'Pruebas y evidencia',
    description: 'Material disponible y validación del cliente.',
    order: 10,
  },
  {
    id: 'acceptance',
    title: 'Criterios de aceptación',
    description: 'Cómo se confirmará que la solución funciona.',
    order: 11,
  },
]

const UNKNOWN = { id: 'unknown', label: 'No lo sé / Debo confirmarlo', isUnknown: true }

export const QUESTIONS: QuestionDefinition[] = [
  // Section 1: Users
  {
    id: 'users_who',
    sectionId: 'users',
    type: 'multi',
    text: '¿Quién utilizará esta solución?',
    helpText: 'Selecciona todas las opciones que apliquen.',
    tooltip: 'Incluye personas reales y procesos automáticos.',
    allowUnknown: true,
    options: [
      { id: 'single_person', label: 'Una sola persona.' },
      { id: 'group_role', label: 'Un grupo o rol.' },
      { id: 'multiple_roles', label: 'Varios roles con responsabilidades diferentes.' },
      { id: 'all_users', label: 'Todos los usuarios.' },
      { id: 'customers_vendors', label: 'Clientes o proveedores.' },
      { id: 'automatic', label: 'Será un proceso automático.' },
      UNKNOWN,
    ],
  },
  {
    id: 'users_same_actions',
    sectionId: 'users',
    type: 'single',
    text: '¿Todos podrán realizar las mismas acciones?',
    showWhen: [{ questionId: 'users_who', anyOf: ['multiple_roles', 'group_role', 'all_users'] }],
    options: [
      { id: 'yes_same', label: 'Sí.' },
      { id: 'view_only_some', label: 'No, algunos sólo consultarán.' },
      { id: 'modify_approve_some', label: 'No, algunos podrán modificar o aprobar.' },
      UNKNOWN,
    ],
  },

  // Section 2: Trigger
  {
    id: 'trigger_what',
    sectionId: 'trigger',
    type: 'multi',
    text: '¿Qué iniciará el proceso?',
    helpText: 'Puedes seleccionar más de una opción si hay varios disparadores.',
    options: [
      { id: 'create_record', label: 'Crear un registro.' },
      { id: 'modify_record', label: 'Modificar un registro.' },
      { id: 'approve_reject', label: 'Aprobar o rechazar algo.' },
      { id: 'press_button', label: 'Presionar un botón.' },
      { id: 'open_screen', label: 'Abrir una pantalla.' },
      { id: 'upload_file', label: 'Cargar un archivo.' },
      { id: 'receive_external', label: 'Recibir información externa.' },
      { id: 'date_schedule', label: 'Llegar a una fecha u horario.' },
      { id: 'manual_run', label: 'El usuario lo ejecutará manualmente.' },
      { id: 'other', label: 'Otro.' },
      UNKNOWN,
    ],
  },
  {
    id: 'trigger_when',
    sectionId: 'trigger',
    type: 'single',
    text: '¿Cuándo debe ejecutarse?',
    options: [
      { id: 'immediate', label: 'Inmediatamente.' },
      { id: 'every_minutes', label: 'Cada ciertos minutos.' },
      { id: 'daily', label: 'Una vez al día.' },
      { id: 'weekly_monthly', label: 'Una vez por semana o mes.' },
      { id: 'specific_date', label: 'En una fecha específica.' },
      { id: 'on_demand', label: 'Cuando el usuario lo solicite.' },
      { id: 'can_delay', label: 'No importa si tarda algunos minutos.' },
      UNKNOWN,
    ],
  },

  // Section 3: Records
  {
    id: 'records_types',
    sectionId: 'records',
    type: 'multi',
    text: '¿Qué información de NetSuite utilizará?',
    helpText: 'Selecciona los tipos de registro involucrados.',
    options: [
      { id: 'customers', label: 'Clientes.' },
      { id: 'vendors', label: 'Proveedores.' },
      { id: 'employees', label: 'Empleados.' },
      { id: 'invoices', label: 'Facturas.' },
      { id: 'payments', label: 'Pagos.' },
      { id: 'sales_orders', label: 'Órdenes de venta.' },
      { id: 'purchase_orders', label: 'Órdenes de compra.' },
      { id: 'items', label: 'Artículos.' },
      { id: 'inventory', label: 'Inventario.' },
      { id: 'projects', label: 'Proyectos.' },
      { id: 'support_cases', label: 'Casos de soporte.' },
      { id: 'custom_records', label: 'Registros personalizados.' },
      { id: 'other', label: 'Otro.' },
      UNKNOWN,
    ],
  },
  {
    id: 'records_details',
    sectionId: 'records',
    type: 'record_details',
    text: 'Detalle de los registros seleccionados',
    helpText:
      'Para cada tipo de registro, indica nombre, ejemplo y qué se lee o se modifica.',
    showWhen: [{ questionId: 'records_types', hasKnownSelection: true }],
  },

  // Section 4: Actions
  {
    id: 'actions_required',
    sectionId: 'actions',
    type: 'multi',
    text: '¿Qué debe hacer la solución?',
    helpText: 'Selecciona todas las acciones esperadas.',
    options: [
      { id: 'query', label: 'Consultar información.' },
      { id: 'create', label: 'Crear registros.' },
      { id: 'modify', label: 'Modificar registros.' },
      { id: 'approve', label: 'Aprobar o rechazar.' },
      { id: 'calculate', label: 'Ejecutar cálculos.' },
      { id: 'generate_file', label: 'Generar un archivo.' },
      { id: 'read_file', label: 'Leer un archivo.' },
      { id: 'send_email', label: 'Enviar un correo.' },
      { id: 'show_report', label: 'Mostrar un reporte.' },
      { id: 'add_button', label: 'Agregar un botón.' },
      { id: 'create_screen', label: 'Crear una pantalla.' },
      { id: 'bulk_update', label: 'Actualizar muchos registros.' },
      { id: 'other', label: 'Otra acción.' },
      UNKNOWN,
    ],
  },

  // Section 5: Volume
  {
    id: 'volume_records',
    sectionId: 'volume',
    type: 'single',
    text: '¿Cuántos registros procesará aproximadamente cada vez?',
    options: [
      { id: 'lt_10', label: 'Menos de 10.' },
      { id: '10_100', label: 'Entre 10 y 100.' },
      { id: '100_1000', label: 'Entre 100 y 1,000.' },
      { id: '1000_10000', label: 'Entre 1,000 y 10,000.' },
      { id: 'gt_10000', label: 'Más de 10,000.' },
      UNKNOWN,
    ],
  },
  {
    id: 'volume_frequency',
    sectionId: 'volume',
    type: 'single',
    text: '¿Con qué frecuencia ocurrirá?',
    options: [
      { id: 'few_month', label: 'Algunas veces al mes.' },
      { id: 'few_week', label: 'Algunas veces por semana.' },
      { id: 'several_day', label: 'Varias veces al día.' },
      { id: 'continuous', label: 'Continuamente durante el día.' },
      { id: 'month_end', label: 'En cierres mensuales.' },
      UNKNOWN,
    ],
  },

  // Section 6: External
  {
    id: 'external_needed',
    sectionId: 'external',
    type: 'single',
    text: '¿La solución necesita conectarse con algo fuera de NetSuite?',
    options: [
      { id: 'no', label: 'No.' },
      { id: 'other_system', label: 'Sí, con otro sistema.', isYes: true },
      { id: 'website', label: 'Sí, con una página web.', isYes: true },
      { id: 'bank', label: 'Sí, con un banco.', isYes: true },
      { id: 'files', label: 'Sí, mediante archivos.', isYes: true },
      { id: 'email', label: 'Sí, mediante correo electrónico.', isYes: true },
      {
        id: 'yes_unknown_how',
        label: 'Sí, pero no sé cómo funciona la conexión.',
        isYes: true,
      },
      UNKNOWN,
    ],
  },
  {
    id: 'external_direction',
    sectionId: 'external',
    type: 'single',
    text: '¿Qué necesita hacer NetSuite?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'send', label: 'Enviar información.' },
      { id: 'receive', label: 'Recibir información.' },
      { id: 'both', label: 'Enviar y recibir información.' },
      UNKNOWN,
    ],
  },
  {
    id: 'external_docs',
    sectionId: 'external',
    type: 'single',
    text: '¿El cliente proporcionó documentación de la conexión?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'partial', label: 'Parcialmente.' },
      { id: 'no', label: 'No.' },
      UNKNOWN,
    ],
  },
  {
    id: 'external_test_env',
    sectionId: 'external',
    type: 'single',
    text: '¿Existe un ambiente externo para realizar pruebas?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'no', label: 'No.' },
      UNKNOWN,
    ],
  },
  {
    id: 'external_access',
    sectionId: 'external',
    type: 'single',
    text: '¿Ya se proporcionaron usuarios o accesos al sistema externo?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'no', label: 'No.' },
      UNKNOWN,
    ],
  },
  {
    id: 'external_similar',
    sectionId: 'external',
    type: 'single',
    text: '¿Existe otra conexión similar funcionando hoy?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'no', label: 'No.' },
      UNKNOWN,
    ],
  },
  {
    id: 'external_realtime',
    sectionId: 'external',
    type: 'single',
    text: '¿La información debe recibirse o enviarse de inmediato?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'yes_immediate', label: 'Sí, de inmediato.' },
      { id: 'near_real_time', label: 'Casi inmediato (minutos).' },
      { id: 'batch_ok', label: 'Puede procesarse por lotes.' },
      UNKNOWN,
    ],
  },
  {
    id: 'external_no_response',
    sectionId: 'external',
    type: 'single',
    text: '¿Qué debe ocurrir si el sistema externo no responde?',
    showWhen: [{ questionId: 'external_needed', hasYesSelection: true }],
    options: [
      { id: 'retry', label: 'Reintentar más tarde.' },
      { id: 'notify', label: 'Notificar a alguien.' },
      { id: 'stop', label: 'Detener el proceso.' },
      { id: 'undefined', label: 'No se ha definido.' },
      UNKNOWN,
    ],
  },

  // Section 7: Customizations
  {
    id: 'custom_depends',
    sectionId: 'customizations',
    type: 'single',
    text: '¿Este proceso depende de alguna personalización existente?',
    options: [
      { id: 'no', label: 'No.' },
      { id: 'script', label: 'Sí, de un script.', isYes: true },
      { id: 'workflow', label: 'Sí, de un workflow.', isYes: true },
      { id: 'saved_search', label: 'Sí, de una búsqueda guardada.', isYes: true },
      { id: 'custom_form', label: 'Sí, de un formulario personalizado.', isYes: true },
      { id: 'custom_record', label: 'Sí, de un registro personalizado.', isYes: true },
      { id: 'other_integration', label: 'Sí, de otra integración.', isYes: true },
      {
        id: 'exists_unknown',
        label: 'Existe algo personalizado, pero no sabemos cómo funciona.',
        isYes: true,
      },
      UNKNOWN,
    ],
  },
  {
    id: 'custom_usage',
    sectionId: 'customizations',
    type: 'multi',
    text: 'Sobre la personalización existente, ¿qué aplica?',
    showWhen: [{ questionId: 'custom_depends', hasYesSelection: true }],
    options: [
      { id: 'consult_only', label: 'Sólo se consultará.' },
      { id: 'must_modify', label: 'Debe modificarse.' },
      { id: 'could_replace', label: 'Podría reemplazarse.' },
      { id: 'undocumented', label: 'No está documentada.' },
      { id: 'other_vendor', label: 'Fue creada por otro proveedor.' },
      { id: 'has_errors', label: 'Actualmente produce errores.' },
      { id: 'not_reviewed', label: 'No ha sido revisada aún.' },
      UNKNOWN,
    ],
  },

  // Section 8: Errors
  {
    id: 'error_behavior',
    sectionId: 'errors',
    type: 'multi',
    text: '¿Qué debería ocurrir si algo falla?',
    options: [
      { id: 'show_message', label: 'Mostrar un mensaje al usuario.' },
      { id: 'send_email', label: 'Enviar un correo.' },
      { id: 'save_error', label: 'Guardar el error para revisarlo.' },
      { id: 'retry', label: 'Intentarlo nuevamente.' },
      { id: 'manual_rerun', label: 'Permitir que alguien lo ejecute otra vez.' },
      { id: 'continue_others', label: 'Continuar con los demás registros.' },
      { id: 'stop_all', label: 'Detener todo el proceso.' },
      { id: 'undefined', label: 'No se ha definido.' },
      UNKNOWN,
    ],
  },
  {
    id: 'error_duplicates',
    sectionId: 'errors',
    type: 'single',
    text: '¿Se deben evitar registros duplicados?',
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'no', label: 'No.' },
      { id: 'na', label: 'No aplica.' },
      UNKNOWN,
    ],
  },

  // Section 9: Security
  {
    id: 'security_sensitive',
    sectionId: 'security',
    type: 'multi',
    text: '¿La solución manejará información sensible?',
    options: [
      { id: 'no', label: 'No.' },
      { id: 'financial', label: 'Información financiera.' },
      { id: 'tax', label: 'Información fiscal.' },
      { id: 'personal', label: 'Datos personales.' },
      { id: 'banking', label: 'Información bancaria.' },
      { id: 'credentials', label: 'Contraseñas o credenciales.' },
      { id: 'other', label: 'Otro.' },
      UNKNOWN,
    ],
  },
  {
    id: 'security_who',
    sectionId: 'security',
    type: 'single',
    text: '¿Quién podrá consultar o modificar la información?',
    options: [
      { id: 'same_users', label: 'Los mismos usuarios del proceso.' },
      { id: 'specific_roles', label: 'Sólo roles específicos.' },
      { id: 'admins_only', label: 'Sólo administradores.' },
      { id: 'broad_access', label: 'Un grupo amplio de usuarios.' },
      { id: 'undefined', label: 'Aún no se ha definido.' },
      UNKNOWN,
    ],
  },

  // Section 10: Testing
  {
    id: 'testing_provided',
    sectionId: 'testing',
    type: 'multi',
    text: '¿Qué ha proporcionado el cliente hasta ahora?',
    options: [
      { id: 'screenshots', label: 'Capturas de pantalla.' },
      { id: 'example_files', label: 'Archivos de ejemplo.' },
      { id: 'example_records', label: 'Registros de ejemplo en NetSuite.' },
      { id: 'expected_results', label: 'Resultados esperados.' },
      { id: 'process_diagram', label: 'Diagrama del proceso.' },
      { id: 'tech_docs', label: 'Documentación técnica.' },
      { id: 'test_cases', label: 'Casos de prueba.' },
      { id: 'nothing', label: 'Nada todavía.' },
      UNKNOWN,
    ],
  },
  {
    id: 'testing_sandbox',
    sectionId: 'testing',
    type: 'single',
    text: '¿Hay un Sandbox de NetSuite disponible?',
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'no', label: 'No.' },
      UNKNOWN,
    ],
  },
  {
    id: 'testing_data',
    sectionId: 'testing',
    type: 'single',
    text: '¿Hay datos de prueba disponibles?',
    options: [
      { id: 'yes', label: 'Sí.' },
      { id: 'partial', label: 'Parcialmente.' },
      { id: 'no', label: 'No.' },
      UNKNOWN,
    ],
  },
  {
    id: 'testing_approver',
    sectionId: 'testing',
    type: 'text',
    text: '¿Quién aprobará el resultado final?',
    placeholder: 'Ej.: Contabilidad, el dueño del proceso, el sponsor del proyecto…',
    example: 'Ejemplo: El área de Cuentas por Pagar y el gerente de sistemas.',
    allowUnknown: true,
  },
  {
    id: 'testing_confirm',
    sectionId: 'testing',
    type: 'textarea',
    text: '¿Cómo confirmará el cliente que la solución funciona?',
    placeholder: 'Describe la forma de validación esperada…',
    example:
      'Ejemplo: Comparar totales del reporte con el archivo del banco y validar 5 casos reales.',
    allowUnknown: true,
  },

  // Section 11: Acceptance
  {
    id: 'acceptance_criteria',
    sectionId: 'acceptance',
    type: 'criteria',
    text: 'Criterios de aceptación',
    helpText:
      'Selecciona, edita o agrega criterios que definan cuándo la solución se considera correcta.',
  },
]

export function getSectionById(id: string): SectionDefinition | undefined {
  return SECTIONS.find((s) => s.id === id)
}

export function getQuestionById(id: string): QuestionDefinition | undefined {
  return QUESTIONS.find((q) => q.id === id)
}

export function getQuestionsForSection(sectionId: string): QuestionDefinition[] {
  return QUESTIONS.filter((q) => q.sectionId === sectionId)
}
