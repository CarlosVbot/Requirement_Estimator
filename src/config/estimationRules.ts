import type { EffortContribution } from '@/models/estimation'
import type { RiskDefinition } from '@/models/risk'

/**
 * Rule matching: when questionId has answer matching optionId (or anyOf),
 * apply the contribution.
 */
export interface EstimationRule {
  id: string
  questionId: string
  /** Match single option id, or any of these for multi answers. */
  optionIds: string[]
  /** If true, match when ANY selected option is in optionIds. Default true. */
  matchAny?: boolean
  contribution: EffortContribution
}

export const RISK_DEFINITIONS: RiskDefinition[] = [
  {
    id: 'risk_external_integration',
    severity: 'high',
    title: 'Dependencia de sistema externo',
    explanation:
      'La solución depende de un sistema fuera de NetSuite. Retrasos o cambios externos pueden impactar el alcance y las pruebas.',
    recommendedAction:
      'Confirmar responsable del sistema externo, ventanas de prueba y criterios de éxito de la conexión.',
    relatedQuestionIds: ['external_needed'],
  },
  {
    id: 'risk_no_external_docs',
    severity: 'high',
    title: 'Sin documentación de la conexión',
    explanation:
      'No hay documentación clara de la integración. Será necesario investigar formatos, autenticación y manejo de errores.',
    recommendedAction:
      'Solicitar documentación, ejemplos de mensajes y un contacto técnico del sistema externo.',
    relatedQuestionIds: ['external_docs'],
  },
  {
    id: 'risk_no_external_test_env',
    severity: 'critical',
    title: 'Sin ambiente externo de pruebas',
    explanation:
      'No existe un ambiente de prueba del sistema externo. Las pruebas pueden retrasarse o realizarse solo en producción.',
    recommendedAction:
      'Gestionar acceso a un ambiente de prueba o definir un plan de pruebas controladas con el cliente.',
    relatedQuestionIds: ['external_test_env'],
  },
  {
    id: 'risk_no_external_access',
    severity: 'high',
    title: 'Sin accesos al sistema externo',
    explanation:
      'Aún no se cuentan con usuarios o credenciales. El desarrollo y las pruebas pueden bloquearse.',
    recommendedAction: 'Solicitar accesos de prueba antes de iniciar el desarrollo.',
    relatedQuestionIds: ['external_access'],
  },
  {
    id: 'risk_bidirectional',
    severity: 'high',
    title: 'Integración bidireccional',
    explanation:
      'Enviar y recibir información aumenta la complejidad de mapeos, reintentos y conciliación de errores.',
    recommendedAction:
      'Definir claramente el flujo en cada dirección, identificadores y qué sistema es la fuente de verdad.',
    relatedQuestionIds: ['external_direction'],
  },
  {
    id: 'risk_unknown_customization',
    severity: 'high',
    title: 'Personalización existente poco conocida',
    explanation:
      'Hay dependencias de personalizaciones que no se entienden bien. Puede haber efectos colaterales.',
    recommendedAction:
      'Incluir una fase de descubrimiento técnico para revisar y documentar lo existente.',
    relatedQuestionIds: ['custom_depends', 'custom_usage'],
  },
  {
    id: 'risk_undocumented_custom',
    severity: 'high',
    title: 'Personalización sin documentación',
    explanation:
      'La personalización no está documentada, lo que incrementa el tiempo de análisis y el riesgo de regresión.',
    recommendedAction: 'Revisar el código o la configuración existente antes de estimar el desarrollo final.',
    relatedQuestionIds: ['custom_usage'],
  },
  {
    id: 'risk_other_vendor',
    severity: 'medium',
    title: 'Personalización de otro proveedor',
    explanation:
      'El componente fue creado por otro proveedor. Puede haber restricciones de acceso o conocimiento.',
    recommendedAction: 'Confirmar si hay soporte, acceso al código y permisos para modificarlo.',
    relatedQuestionIds: ['custom_usage'],
  },
  {
    id: 'risk_custom_errors',
    severity: 'high',
    title: 'Personalización con errores actuales',
    explanation:
      'La dependencia ya presenta fallos. Resolverlos puede formar parte del alcance o bloquear el proyecto.',
    recommendedAction: 'Separar la corrección de la nueva funcionalidad y validar el impacto.',
    relatedQuestionIds: ['custom_usage'],
  },
  {
    id: 'risk_high_volume',
    severity: 'high',
    title: 'Volumen alto de registros',
    explanation:
      'Procesar muchos registros requiere diseño de lotes, límites de gobernanza y pruebas de rendimiento.',
    recommendedAction:
      'Confirmar volúmenes reales, horarios de ejecución y criterios de rendimiento esperados.',
    relatedQuestionIds: ['volume_records'],
  },
  {
    id: 'risk_unknown_volume',
    severity: 'medium',
    title: 'Volumen desconocido',
    explanation:
      'No se conoce la cantidad de registros. La solución técnica y el esfuerzo pueden cambiar mucho.',
    recommendedAction: 'Pedir al cliente un rango estimado o una muestra histórica.',
    relatedQuestionIds: ['volume_records'],
  },
  {
    id: 'risk_no_sandbox',
    severity: 'high',
    title: 'Sin Sandbox de NetSuite',
    explanation:
      'Sin Sandbox, las pruebas y el despliegue son más riesgosos y pueden afectar producción.',
    recommendedAction:
      'Solicitar un Sandbox o definir un plan de pruebas muy controlado con respaldo.',
    relatedQuestionIds: ['testing_sandbox'],
  },
  {
    id: 'risk_no_examples',
    severity: 'medium',
    title: 'Sin ejemplos ni evidencia',
    explanation:
      'El cliente aún no entregó ejemplos, capturas o resultados esperados. Aumenta la incertidumbre.',
    recommendedAction: 'Solicitar al menos un caso de ejemplo y el resultado esperado.',
    relatedQuestionIds: ['testing_provided'],
  },
  {
    id: 'risk_sensitive_data',
    severity: 'medium',
    title: 'Información sensible',
    explanation:
      'Se manejarán datos sensibles. Se requieren controles de acceso, minimización y pruebas de permisos.',
    recommendedAction: 'Definir roles autorizados y validar con el cliente las restricciones.',
    relatedQuestionIds: ['security_sensitive'],
  },
  {
    id: 'risk_credentials',
    severity: 'critical',
    title: 'Manejo de credenciales',
    explanation:
      'Almacenar o transmitir contraseñas/credenciales exige diseño de seguridad cuidadoso.',
    recommendedAction:
      'Evitar guardar secretos en claro y definir un mecanismo seguro de almacenamiento.',
    relatedQuestionIds: ['security_sensitive'],
  },
  {
    id: 'risk_undefined_errors',
    severity: 'medium',
    title: 'Manejo de errores no definido',
    explanation:
      'No está claro qué debe ocurrir ante fallos. Esto genera retrabajo en diseño y pruebas.',
    recommendedAction: 'Acordar mensajes, notificaciones, reintentos y responsables de revisión.',
    relatedQuestionIds: ['error_behavior'],
  },
  {
    id: 'risk_retry',
    severity: 'medium',
    title: 'Reintentos y monitoreo',
    explanation:
      'Reintentar operaciones implica colas, control de duplicados y seguimiento de fallos.',
    recommendedAction: 'Definir número de reintentos, intervalos y qué se notifica.',
    relatedQuestionIds: ['error_behavior', 'external_no_response'],
  },
  {
    id: 'risk_duplicates',
    severity: 'medium',
    title: 'Prevención de duplicados',
    explanation:
      'Evitar duplicados requiere reglas de unicidad e idempotencia, especialmente con reintentos o integraciones.',
    recommendedAction: 'Definir la clave de unicidad y el comportamiento si el registro ya existe.',
    relatedQuestionIds: ['error_duplicates'],
  },
  {
    id: 'risk_many_unknowns',
    severity: 'high',
    title: 'Muchas respuestas sin confirmar',
    explanation:
      'Hay demasiadas respuestas “No lo sé”. La estimación no es confiable hasta aclararlas.',
    recommendedAction:
      'Completar una ronda de descubrimiento con el cliente antes de comprometer horas.',
  },
  {
    id: 'risk_realtime_integration',
    severity: 'medium',
    title: 'Respuesta inmediata requerida',
    explanation:
      'La integración en tiempo real es más exigente en disponibilidad, timeouts y experiencia de usuario.',
    recommendedAction: 'Validar si un proceso por lotes o casi inmediato es aceptable.',
    relatedQuestionIds: ['external_realtime'],
  },
  {
    id: 'risk_multiple_roles',
    severity: 'medium',
    title: 'Múltiples roles y permisos',
    explanation:
      'Diferentes roles con distintas acciones aumentan la configuración y las pruebas de seguridad.',
    recommendedAction: 'Documentar matriz de roles vs. acciones permitidas.',
    relatedQuestionIds: ['users_who', 'users_same_actions'],
  },
]

/** Follow-up questions shown in missing information when rules fire. */
export const FOLLOW_UP_QUESTIONS: Record<string, string> = {
  fu_volume: '¿Cuál es el volumen aproximado de registros por ejecución?',
  fu_frequency: '¿Con qué frecuencia debe ejecutarse el proceso?',
  fu_external_docs: '¿Existe documentación o ejemplos de la conexión externa?',
  fu_external_env: '¿Hay un ambiente de prueba del sistema externo?',
  fu_external_access: '¿Cuándo se entregarán accesos al sistema externo?',
  fu_custom_review: '¿Se puede revisar la personalización existente y su documentación?',
  fu_acceptance: '¿Cuáles son los criterios concretos de aceptación del cliente?',
  fu_sandbox: '¿Habrá Sandbox de NetSuite para desarrollo y pruebas?',
  fu_examples: '¿Puede el cliente compartir ejemplos reales o capturas del proceso?',
  fu_error_policy: '¿Qué debe ocurrir exactamente cuando falle un registro o la integración?',
  fu_duplicate_key: '¿Cuál es la regla para identificar y evitar duplicados?',
  fu_approver: '¿Quién firmará la aceptación funcional de la solución?',
  fu_roles: '¿Qué roles podrán ejecutar, consultar o aprobar en el proceso?',
  fu_trigger: '¿Qué evento o acción exacta inicia el proceso?',
  fu_external_owner: '¿Quién es el responsable técnico del sistema externo?',
}

export const ASSUMPTION_TEMPLATES: Record<string, string> = {
  as_standard_ns: 'Se asume una cuenta NetSuite estándar con permisos de administrador para desarrollo.',
  as_sandbox: 'Se asume disponibilidad de un Sandbox para desarrollo y pruebas.',
  as_single_process: 'Se asume un único proceso principal, sin variantes por subsidiaria no mencionadas.',
  as_no_localization: 'Se asume que no se requieren localizaciones fiscales complejas adicionales.',
  as_client_examples: 'Se asume que el cliente entregará ejemplos y validará resultados en un tiempo razonable.',
  as_no_ui_redesign: 'Se asume que no se rediseña la experiencia completa de NetSuite, solo lo necesario para el proceso.',
  as_happy_path: 'La estimación cubre el flujo principal acordado; excepciones no descritas pueden incrementar el esfuerzo.',
  as_no_perf_sla: 'No se ha definido un SLA estricto de rendimiento; se asumen tiempos razonables de negocio.',
  as_existing_stable: 'Se asume que las personalizaciones existentes consultadas son estables y accesibles.',
}

export const SUGGESTED_CRITERIA: Record<string, string> = {
  ac_record_created: 'El registro se crea correctamente con los datos esperados.',
  ac_amounts_match: 'Los importes y totales coinciden con el resultado esperado.',
  ac_no_duplicates: 'No se crean registros duplicados al repetir la operación.',
  ac_auth_users: 'Los usuarios autorizados pueden ejecutar el proceso.',
  ac_unauth_users: 'Los usuarios no autorizados no pueden ejecutar el proceso.',
  ac_errors_logged: 'Los errores se registran de forma revisable.',
  ac_notifications: 'Se envían las notificaciones acordadas.',
  ac_external_ack: 'El sistema externo confirma la recepción o el resultado esperado.',
  ac_time_ok: 'El proceso finaliza dentro del tiempo de negocio esperado.',
  ac_bulk_ok: 'Los volúmenes grandes se procesan sin interrupciones inesperadas.',
  ac_file_generated: 'El archivo se genera con el formato y contenido correctos.',
  ac_email_sent: 'El correo se envía a los destinatarios correctos.',
  ac_report_shown: 'El reporte muestra la información filtrada y ordenada según lo acordado.',
  ac_approval_flow: 'Las aprobaciones y rechazos actualizan el estado correctamente.',
}

/**
 * Rule table: answer option → effort/risk/tech contributions.
 * Keep pure data so UI never hardcodes estimation math.
 */
export const ESTIMATION_RULES: EstimationRule[] = [
  // Users
  {
    id: 'rule_multi_roles',
    questionId: 'users_who',
    optionIds: ['multiple_roles'],
    contribution: {
      baseHours: 1.5,
      complexityPoints: 3,
      phaseAdjustments: { configuration: 1, testing: 1.5 },
      riskIds: ['risk_multiple_roles'],
      technicalComponentIds: ['role_permission'],
      followUpQuestionIds: ['fu_roles'],
      assumptionIds: ['as_standard_ns'],
      factorDescription: 'Varios roles con responsabilidades distintas',
    },
  },
  {
    id: 'rule_all_users',
    questionId: 'users_who',
    optionIds: ['all_users'],
    contribution: {
      complexityPoints: 2,
      phaseAdjustments: { testing: 1 },
      technicalComponentIds: ['role_permission'],
      factorDescription: 'Disponible para todos los usuarios',
    },
  },
  {
    id: 'rule_customers_vendors',
    questionId: 'users_who',
    optionIds: ['customers_vendors'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      phaseAdjustments: { development: 2, testing: 1 },
      factorDescription: 'Acceso de clientes o proveedores',
    },
  },
  {
    id: 'rule_automatic_user',
    questionId: 'users_who',
    optionIds: ['automatic'],
    contribution: {
      complexityPoints: 1,
      technicalComponentIds: ['scheduled_script'],
      factorDescription: 'Proceso automático sin intervención manual',
    },
  },
  {
    id: 'rule_users_unknown',
    questionId: 'users_who',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 4,
      followUpQuestionIds: ['fu_roles'],
      factorDescription: 'Usuarios no confirmados',
    },
  },
  {
    id: 'rule_diff_actions',
    questionId: 'users_same_actions',
    optionIds: ['view_only_some', 'modify_approve_some'],
    contribution: {
      baseHours: 1,
      complexityPoints: 2,
      phaseAdjustments: { configuration: 1, testing: 1 },
      riskIds: ['risk_multiple_roles'],
      technicalComponentIds: ['role_permission'],
      acceptanceCriteriaIds: ['ac_auth_users', 'ac_unauth_users'],
      factorDescription: 'Permisos diferenciados por rol',
    },
  },

  // Triggers
  {
    id: 'rule_create_modify',
    questionId: 'trigger_what',
    optionIds: ['create_record', 'modify_record'],
    contribution: {
      complexityPoints: 2,
      technicalComponentIds: ['user_event'],
      classificationIds: ['simple_dev'],
      factorDescription: 'Disparo al crear o modificar registros',
    },
  },
  {
    id: 'rule_approve',
    questionId: 'trigger_what',
    optionIds: ['approve_reject'],
    contribution: {
      complexityPoints: 2,
      technicalComponentIds: ['suiteflow'],
      classificationIds: ['workflow'],
      acceptanceCriteriaIds: ['ac_approval_flow'],
      factorDescription: 'Flujo de aprobación o rechazo',
    },
  },
  {
    id: 'rule_button',
    questionId: 'trigger_what',
    optionIds: ['press_button'],
    contribution: {
      baseHours: 1,
      complexityPoints: 2,
      technicalComponentIds: ['client_script', 'workflow_action', 'suitelet'],
      classificationIds: ['simple_dev'],
      factorDescription: 'Acción iniciada por botón',
    },
  },
  {
    id: 'rule_open_screen',
    questionId: 'trigger_what',
    optionIds: ['open_screen'],
    contribution: {
      complexityPoints: 1,
      technicalComponentIds: ['client_script', 'suitelet'],
      factorDescription: 'Disparo al abrir una pantalla',
    },
  },
  {
    id: 'rule_upload_file',
    questionId: 'trigger_what',
    optionIds: ['upload_file'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      technicalComponentIds: ['suitelet', 'map_reduce'],
      factorDescription: 'Proceso iniciado por carga de archivo',
    },
  },
  {
    id: 'rule_receive_external',
    questionId: 'trigger_what',
    optionIds: ['receive_external'],
    contribution: {
      baseHours: 3,
      complexityPoints: 4,
      technicalComponentIds: ['restlet', 'external_integration'],
      classificationIds: ['external_integration'],
      riskIds: ['risk_external_integration'],
      factorDescription: 'Inicio por información externa',
    },
  },
  {
    id: 'rule_date_schedule',
    questionId: 'trigger_what',
    optionIds: ['date_schedule'],
    contribution: {
      complexityPoints: 2,
      technicalComponentIds: ['scheduled_script'],
      factorDescription: 'Inicio por fecha u horario',
    },
  },
  {
    id: 'rule_manual_run',
    questionId: 'trigger_what',
    optionIds: ['manual_run'],
    contribution: {
      complexityPoints: 1,
      technicalComponentIds: ['suitelet', 'workflow_action'],
      factorDescription: 'Ejecución manual por el usuario',
    },
  },
  {
    id: 'rule_trigger_unknown',
    questionId: 'trigger_what',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 4,
      followUpQuestionIds: ['fu_trigger'],
      factorDescription: 'Disparador del proceso no confirmado',
    },
  },
  {
    id: 'rule_immediate',
    questionId: 'trigger_when',
    optionIds: ['immediate'],
    contribution: {
      complexityPoints: 2,
      technicalComponentIds: ['user_event', 'client_script'],
      factorDescription: 'Ejecución inmediata',
    },
  },
  {
    id: 'rule_every_minutes',
    questionId: 'trigger_when',
    optionIds: ['every_minutes'],
    contribution: {
      baseHours: 1,
      complexityPoints: 3,
      technicalComponentIds: ['scheduled_script', 'map_reduce'],
      classificationIds: ['batch_processing'],
      factorDescription: 'Ejecución frecuente (minutos)',
    },
  },
  {
    id: 'rule_scheduled',
    questionId: 'trigger_when',
    optionIds: ['daily', 'weekly_monthly', 'specific_date'],
    contribution: {
      complexityPoints: 2,
      technicalComponentIds: ['scheduled_script'],
      factorDescription: 'Ejecución programada',
    },
  },
  {
    id: 'rule_when_unknown',
    questionId: 'trigger_when',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 3,
      factorDescription: 'Momento de ejecución no confirmado',
    },
  },

  // Records
  {
    id: 'rule_custom_records',
    questionId: 'records_types',
    optionIds: ['custom_records'],
    contribution: {
      baseHours: 1.5,
      complexityPoints: 2,
      technicalComponentIds: ['custom_record'],
      factorDescription: 'Uso de registros personalizados',
    },
  },
  {
    id: 'rule_many_record_types',
    questionId: 'records_types',
    optionIds: [
      'customers',
      'vendors',
      'employees',
      'invoices',
      'payments',
      'sales_orders',
      'purchase_orders',
      'items',
      'inventory',
      'projects',
      'support_cases',
      'custom_records',
      'other',
    ],
    contribution: {
      // Applied per matching option via service logic using match counting
      complexityPoints: 0.5,
      factorDescription: 'Múltiples tipos de registro involucrados',
    },
  },
  {
    id: 'rule_records_unknown',
    questionId: 'records_types',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 4,
      factorDescription: 'Registros de NetSuite no confirmados',
    },
  },

  // Actions
  {
    id: 'rule_query_only',
    questionId: 'actions_required',
    optionIds: ['query'],
    contribution: {
      baseHours: 0.5,
      complexityPoints: 1,
      technicalComponentIds: ['saved_search'],
      classificationIds: ['saved_search', 'native_config'],
      acceptanceCriteriaIds: ['ac_report_shown'],
      factorDescription: 'Consulta de información',
    },
  },
  {
    id: 'rule_create_action',
    questionId: 'actions_required',
    optionIds: ['create'],
    contribution: {
      baseHours: 1.5,
      complexityPoints: 2,
      technicalComponentIds: ['user_event', 'suitelet'],
      classificationIds: ['simple_dev'],
      acceptanceCriteriaIds: ['ac_record_created'],
      factorDescription: 'Creación de registros',
    },
  },
  {
    id: 'rule_modify_action',
    questionId: 'actions_required',
    optionIds: ['modify'],
    contribution: {
      baseHours: 1.5,
      complexityPoints: 2,
      classificationIds: ['simple_dev'],
      factorDescription: 'Modificación de registros',
    },
  },
  {
    id: 'rule_approve_action',
    questionId: 'actions_required',
    optionIds: ['approve'],
    contribution: {
      baseHours: 1,
      complexityPoints: 2,
      technicalComponentIds: ['suiteflow'],
      classificationIds: ['workflow'],
      acceptanceCriteriaIds: ['ac_approval_flow'],
      factorDescription: 'Aprobaciones o rechazos',
    },
  },
  {
    id: 'rule_calculate',
    questionId: 'actions_required',
    optionIds: ['calculate'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      classificationIds: ['advanced_dev'],
      acceptanceCriteriaIds: ['ac_amounts_match'],
      factorDescription: 'Cálculos de negocio',
    },
  },
  {
    id: 'rule_generate_file',
    questionId: 'actions_required',
    optionIds: ['generate_file'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      technicalComponentIds: ['scheduled_script', 'suitelet'],
      acceptanceCriteriaIds: ['ac_file_generated'],
      factorDescription: 'Generación de archivos',
    },
  },
  {
    id: 'rule_read_file',
    questionId: 'actions_required',
    optionIds: ['read_file'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      technicalComponentIds: ['suitelet', 'map_reduce'],
      factorDescription: 'Lectura de archivos',
    },
  },
  {
    id: 'rule_send_email',
    questionId: 'actions_required',
    optionIds: ['send_email'],
    contribution: {
      baseHours: 0.5,
      complexityPoints: 1,
      acceptanceCriteriaIds: ['ac_email_sent', 'ac_notifications'],
      factorDescription: 'Envío de correos',
    },
  },
  {
    id: 'rule_show_report',
    questionId: 'actions_required',
    optionIds: ['show_report'],
    contribution: {
      baseHours: 1,
      complexityPoints: 1,
      technicalComponentIds: ['saved_search'],
      classificationIds: ['saved_search', 'native_config'],
      acceptanceCriteriaIds: ['ac_report_shown'],
      factorDescription: 'Visualización de reporte',
    },
  },
  {
    id: 'rule_add_button',
    questionId: 'actions_required',
    optionIds: ['add_button'],
    contribution: {
      baseHours: 1,
      complexityPoints: 2,
      technicalComponentIds: ['client_script', 'workflow_action'],
      factorDescription: 'Botón en la interfaz',
    },
  },
  {
    id: 'rule_create_screen',
    questionId: 'actions_required',
    optionIds: ['create_screen'],
    contribution: {
      baseHours: 4,
      complexityPoints: 4,
      technicalComponentIds: ['suitelet'],
      classificationIds: ['advanced_dev'],
      factorDescription: 'Pantalla personalizada',
    },
  },
  {
    id: 'rule_bulk_update',
    questionId: 'actions_required',
    optionIds: ['bulk_update'],
    contribution: {
      baseHours: 3,
      complexityPoints: 4,
      technicalComponentIds: ['map_reduce', 'scheduled_script'],
      classificationIds: ['batch_processing', 'advanced_dev'],
      acceptanceCriteriaIds: ['ac_bulk_ok'],
      factorDescription: 'Actualización masiva de registros',
    },
  },
  {
    id: 'rule_actions_unknown',
    questionId: 'actions_required',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 5,
      factorDescription: 'Acciones requeridas no confirmadas',
    },
  },

  // Volume
  {
    id: 'rule_vol_lt_10',
    questionId: 'volume_records',
    optionIds: ['lt_10'],
    contribution: {
      complexityPoints: 0,
      factorDescription: 'Volumen bajo (<10)',
    },
  },
  {
    id: 'rule_vol_10_100',
    questionId: 'volume_records',
    optionIds: ['10_100'],
    contribution: {
      complexityPoints: 1,
      phaseAdjustments: { testing: 0.5 },
      factorDescription: 'Volumen moderado (10–100)',
    },
  },
  {
    id: 'rule_vol_100_1000',
    questionId: 'volume_records',
    optionIds: ['100_1000'],
    contribution: {
      baseHours: 1,
      complexityPoints: 3,
      technicalComponentIds: ['map_reduce', 'scheduled_script'],
      classificationIds: ['batch_processing'],
      factorDescription: 'Volumen medio-alto (100–1,000)',
    },
  },
  {
    id: 'rule_vol_1000_10000',
    questionId: 'volume_records',
    optionIds: ['1000_10000'],
    contribution: {
      baseHours: 3,
      complexityPoints: 5,
      riskIds: ['risk_high_volume'],
      technicalComponentIds: ['map_reduce'],
      classificationIds: ['batch_processing', 'advanced_dev'],
      acceptanceCriteriaIds: ['ac_bulk_ok', 'ac_time_ok'],
      factorDescription: 'Volumen alto (1,000–10,000)',
    },
  },
  {
    id: 'rule_vol_gt_10000',
    questionId: 'volume_records',
    optionIds: ['gt_10000'],
    contribution: {
      baseHours: 5,
      complexityPoints: 7,
      riskIds: ['risk_high_volume'],
      technicalComponentIds: ['map_reduce'],
      classificationIds: ['batch_processing', 'advanced_dev'],
      acceptanceCriteriaIds: ['ac_bulk_ok', 'ac_time_ok'],
      factorDescription: 'Volumen muy alto (>10,000)',
    },
  },
  {
    id: 'rule_vol_unknown',
    questionId: 'volume_records',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 5,
      riskIds: ['risk_unknown_volume'],
      followUpQuestionIds: ['fu_volume'],
      factorDescription: 'Volumen desconocido',
    },
  },
  {
    id: 'rule_freq_continuous',
    questionId: 'volume_frequency',
    optionIds: ['continuous', 'several_day'],
    contribution: {
      baseHours: 1.5,
      complexityPoints: 3,
      phaseAdjustments: { testing: 1 },
      factorDescription: 'Alta frecuencia de ejecución',
    },
  },
  {
    id: 'rule_freq_unknown',
    questionId: 'volume_frequency',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 3,
      followUpQuestionIds: ['fu_frequency'],
      factorDescription: 'Frecuencia no confirmada',
    },
  },

  // External
  {
    id: 'rule_external_yes',
    questionId: 'external_needed',
    optionIds: ['other_system', 'website', 'bank', 'files', 'email', 'yes_unknown_how'],
    contribution: {
      baseHours: 6,
      complexityPoints: 6,
      phaseAdjustments: { integration: 6, testing: 3, analysis: 2 },
      riskIds: ['risk_external_integration'],
      technicalComponentIds: ['external_integration', 'error_log'],
      classificationIds: ['external_integration'],
      acceptanceCriteriaIds: ['ac_external_ack'],
      followUpQuestionIds: ['fu_external_docs', 'fu_external_owner'],
      factorDescription: 'Conexión con sistema o canal externo',
    },
  },
  {
    id: 'rule_external_unknown_how',
    questionId: 'external_needed',
    optionIds: ['yes_unknown_how'],
    contribution: {
      uncertaintyPoints: 4,
      riskIds: ['risk_no_external_docs'],
      classificationIds: ['technical_discovery'],
      factorDescription: 'Conexión externa sin mecanismo conocido',
    },
  },
  {
    id: 'rule_external_unknown',
    questionId: 'external_needed',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 5,
      followUpQuestionIds: ['fu_external_docs'],
      factorDescription: 'No se sabe si hay conexión externa',
    },
  },
  {
    id: 'rule_external_both',
    questionId: 'external_direction',
    optionIds: ['both'],
    contribution: {
      baseHours: 4,
      complexityPoints: 4,
      phaseAdjustments: { integration: 4 },
      riskIds: ['risk_bidirectional'],
      factorDescription: 'Integración bidireccional',
    },
  },
  {
    id: 'rule_external_direction_unknown',
    questionId: 'external_direction',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 3,
      factorDescription: 'Dirección de integración no confirmada',
    },
  },
  {
    id: 'rule_no_docs',
    questionId: 'external_docs',
    optionIds: ['no'],
    contribution: {
      baseHours: 3,
      uncertaintyPoints: 4,
      phaseAdjustments: { analysis: 3 },
      riskIds: ['risk_no_external_docs'],
      classificationIds: ['technical_discovery'],
      followUpQuestionIds: ['fu_external_docs'],
      factorDescription: 'Sin documentación de conexión',
    },
  },
  {
    id: 'rule_partial_docs',
    questionId: 'external_docs',
    optionIds: ['partial'],
    contribution: {
      baseHours: 1.5,
      uncertaintyPoints: 2,
      phaseAdjustments: { analysis: 1.5 },
      factorDescription: 'Documentación parcial de conexión',
    },
  },
  {
    id: 'rule_no_ext_test',
    questionId: 'external_test_env',
    optionIds: ['no'],
    contribution: {
      baseHours: 2,
      uncertaintyPoints: 4,
      riskIds: ['risk_no_external_test_env'],
      followUpQuestionIds: ['fu_external_env'],
      factorDescription: 'Sin ambiente externo de pruebas',
    },
  },
  {
    id: 'rule_no_ext_access',
    questionId: 'external_access',
    optionIds: ['no'],
    contribution: {
      uncertaintyPoints: 3,
      riskIds: ['risk_no_external_access'],
      followUpQuestionIds: ['fu_external_access'],
      factorDescription: 'Sin accesos al sistema externo',
    },
  },
  {
    id: 'rule_realtime',
    questionId: 'external_realtime',
    optionIds: ['yes_immediate'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      riskIds: ['risk_realtime_integration'],
      factorDescription: 'Integración en tiempo real',
    },
  },
  {
    id: 'rule_ext_retry',
    questionId: 'external_no_response',
    optionIds: ['retry'],
    contribution: {
      baseHours: 2,
      complexityPoints: 2,
      technicalComponentIds: ['retry_queue', 'error_log'],
      riskIds: ['risk_retry'],
      factorDescription: 'Reintentos si el externo no responde',
    },
  },
  {
    id: 'rule_ext_no_response_undef',
    questionId: 'external_no_response',
    optionIds: ['undefined', 'unknown'],
    contribution: {
      uncertaintyPoints: 3,
      riskIds: ['risk_undefined_errors'],
      followUpQuestionIds: ['fu_error_policy'],
      factorDescription: 'Política ante fallo externo no definida',
    },
  },

  // Customizations
  {
    id: 'rule_custom_yes',
    questionId: 'custom_depends',
    optionIds: [
      'script',
      'workflow',
      'saved_search',
      'custom_form',
      'custom_record',
      'other_integration',
      'exists_unknown',
    ],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      phaseAdjustments: { analysis: 2 },
      factorDescription: 'Dependencia de personalización existente',
    },
  },
  {
    id: 'rule_custom_unknown_how',
    questionId: 'custom_depends',
    optionIds: ['exists_unknown'],
    contribution: {
      baseHours: 3,
      uncertaintyPoints: 5,
      riskIds: ['risk_unknown_customization'],
      classificationIds: ['technical_discovery'],
      followUpQuestionIds: ['fu_custom_review'],
      factorDescription: 'Personalización existente desconocida',
    },
  },
  {
    id: 'rule_custom_unknown',
    questionId: 'custom_depends',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 4,
      followUpQuestionIds: ['fu_custom_review'],
      factorDescription: 'Dependencias de personalización no confirmadas',
    },
  },
  {
    id: 'rule_custom_modify',
    questionId: 'custom_usage',
    optionIds: ['must_modify'],
    contribution: {
      baseHours: 3,
      complexityPoints: 3,
      phaseAdjustments: { development: 2, testing: 2 },
      factorDescription: 'Se debe modificar personalización existente',
    },
  },
  {
    id: 'rule_custom_undocumented',
    questionId: 'custom_usage',
    optionIds: ['undocumented', 'not_reviewed'],
    contribution: {
      baseHours: 2,
      uncertaintyPoints: 4,
      riskIds: ['risk_undocumented_custom', 'risk_unknown_customization'],
      classificationIds: ['technical_discovery'],
      followUpQuestionIds: ['fu_custom_review'],
      factorDescription: 'Personalización no documentada o sin revisar',
    },
  },
  {
    id: 'rule_custom_other_vendor',
    questionId: 'custom_usage',
    optionIds: ['other_vendor'],
    contribution: {
      baseHours: 1,
      uncertaintyPoints: 2,
      riskIds: ['risk_other_vendor'],
      factorDescription: 'Personalización de otro proveedor',
    },
  },
  {
    id: 'rule_custom_has_errors',
    questionId: 'custom_usage',
    optionIds: ['has_errors'],
    contribution: {
      baseHours: 2,
      complexityPoints: 2,
      riskIds: ['risk_custom_errors'],
      factorDescription: 'Personalización con errores actuales',
    },
  },

  // Errors
  {
    id: 'rule_error_retry',
    questionId: 'error_behavior',
    optionIds: ['retry'],
    contribution: {
      baseHours: 2,
      complexityPoints: 2,
      technicalComponentIds: ['retry_queue', 'error_log'],
      riskIds: ['risk_retry'],
      factorDescription: 'Reintentos ante fallos',
    },
  },
  {
    id: 'rule_error_save',
    questionId: 'error_behavior',
    optionIds: ['save_error'],
    contribution: {
      baseHours: 1,
      technicalComponentIds: ['error_log', 'custom_record'],
      acceptanceCriteriaIds: ['ac_errors_logged'],
      factorDescription: 'Registro de errores',
    },
  },
  {
    id: 'rule_error_email',
    questionId: 'error_behavior',
    optionIds: ['send_email'],
    contribution: {
      baseHours: 0.5,
      acceptanceCriteriaIds: ['ac_notifications'],
      factorDescription: 'Notificación de errores por correo',
    },
  },
  {
    id: 'rule_error_undefined',
    questionId: 'error_behavior',
    optionIds: ['undefined', 'unknown'],
    contribution: {
      uncertaintyPoints: 3,
      riskIds: ['risk_undefined_errors'],
      followUpQuestionIds: ['fu_error_policy'],
      factorDescription: 'Manejo de errores no definido',
    },
  },
  {
    id: 'rule_duplicates_yes',
    questionId: 'error_duplicates',
    optionIds: ['yes'],
    contribution: {
      baseHours: 1.5,
      complexityPoints: 2,
      riskIds: ['risk_duplicates'],
      acceptanceCriteriaIds: ['ac_no_duplicates'],
      followUpQuestionIds: ['fu_duplicate_key'],
      factorDescription: 'Prevención de duplicados',
    },
  },
  {
    id: 'rule_duplicates_unknown',
    questionId: 'error_duplicates',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 2,
      followUpQuestionIds: ['fu_duplicate_key'],
      factorDescription: 'Política de duplicados no confirmada',
    },
  },

  // Security
  {
    id: 'rule_sensitive',
    questionId: 'security_sensitive',
    optionIds: ['financial', 'tax', 'personal', 'banking', 'other'],
    contribution: {
      baseHours: 1,
      complexityPoints: 2,
      phaseAdjustments: { testing: 1 },
      riskIds: ['risk_sensitive_data'],
      technicalComponentIds: ['role_permission'],
      acceptanceCriteriaIds: ['ac_auth_users', 'ac_unauth_users'],
      factorDescription: 'Manejo de información sensible',
    },
  },
  {
    id: 'rule_credentials',
    questionId: 'security_sensitive',
    optionIds: ['credentials'],
    contribution: {
      baseHours: 2,
      complexityPoints: 3,
      riskIds: ['risk_credentials'],
      factorDescription: 'Manejo de contraseñas o credenciales',
    },
  },
  {
    id: 'rule_security_unknown',
    questionId: 'security_sensitive',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 3,
      factorDescription: 'Sensibilidad de datos no confirmada',
    },
  },
  {
    id: 'rule_security_who_undefined',
    questionId: 'security_who',
    optionIds: ['undefined', 'unknown'],
    contribution: {
      uncertaintyPoints: 3,
      followUpQuestionIds: ['fu_roles'],
      factorDescription: 'Permisos de acceso no definidos',
    },
  },
  {
    id: 'rule_security_specific',
    questionId: 'security_who',
    optionIds: ['specific_roles', 'admins_only'],
    contribution: {
      complexityPoints: 1,
      phaseAdjustments: { configuration: 0.5, testing: 0.5 },
      technicalComponentIds: ['role_permission'],
      factorDescription: 'Restricción a roles específicos',
    },
  },

  // Testing
  {
    id: 'rule_nothing_provided',
    questionId: 'testing_provided',
    optionIds: ['nothing'],
    contribution: {
      uncertaintyPoints: 4,
      riskIds: ['risk_no_examples'],
      followUpQuestionIds: ['fu_examples'],
      factorDescription: 'Sin evidencia ni ejemplos del cliente',
    },
  },
  {
    id: 'rule_has_examples',
    questionId: 'testing_provided',
    optionIds: ['example_files', 'example_records', 'expected_results', 'test_cases'],
    contribution: {
      uncertaintyPoints: -1,
      factorDescription: 'Ejemplos o casos de prueba disponibles',
    },
  },
  {
    id: 'rule_no_sandbox',
    questionId: 'testing_sandbox',
    optionIds: ['no'],
    contribution: {
      baseHours: 1,
      uncertaintyPoints: 3,
      riskIds: ['risk_no_sandbox'],
      followUpQuestionIds: ['fu_sandbox'],
      factorDescription: 'Sin Sandbox de NetSuite',
    },
  },
  {
    id: 'rule_sandbox_unknown',
    questionId: 'testing_sandbox',
    optionIds: ['unknown'],
    contribution: {
      uncertaintyPoints: 2,
      followUpQuestionIds: ['fu_sandbox'],
      factorDescription: 'Disponibilidad de Sandbox no confirmada',
    },
  },
  {
    id: 'rule_no_test_data',
    questionId: 'testing_data',
    optionIds: ['no'],
    contribution: {
      baseHours: 1,
      uncertaintyPoints: 2,
      phaseAdjustments: { testing: 1 },
      factorDescription: 'Sin datos de prueba',
    },
  },
]

export const DEFAULT_OUT_OF_SCOPE = [
  'Cambios de proceso de negocio no descritos en este prerequerimiento.',
  'Capacitación masiva de usuarios finales (salvo una sesión de entrega acordada).',
  'Migración histórica de datos no solicitada explícitamente.',
  'Rediseño completo de formularios o pantallas nativas no relacionadas.',
  'Soporte correctivo posterior a la aceptación, salvo lo definido en el contrato.',
  'Integraciones adicionales con sistemas no mencionados.',
]

export function getRiskById(id: string): RiskDefinition | undefined {
  return RISK_DEFINITIONS.find((r) => r.id === id)
}
