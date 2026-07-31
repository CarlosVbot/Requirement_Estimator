export interface TechnicalComponentDef {
  id: string
  name: string
  defaultReason: string
}

export const TECHNICAL_COMPONENTS: TechnicalComponentDef[] = [
  {
    id: 'saved_search',
    name: 'Búsqueda guardada / Workbook',
    defaultReason: 'Puede cubrir consultas y reportes sin desarrollo personalizado.',
  },
  {
    id: 'suiteflow',
    name: 'SuiteFlow (Workflow)',
    defaultReason: 'Puede modelar aprobaciones y cambios de estado con configuración.',
  },
  {
    id: 'client_script',
    name: 'Client Script',
    defaultReason: 'Puede validar o enriquecer la experiencia en pantalla del usuario.',
  },
  {
    id: 'user_event',
    name: 'User Event Script',
    defaultReason: 'Puede reaccionar al crear o modificar registros en el servidor.',
  },
  {
    id: 'suitelet',
    name: 'Suitelet',
    defaultReason: 'Puede exponer una pantalla o servicio controlado dentro de NetSuite.',
  },
  {
    id: 'map_reduce',
    name: 'Map/Reduce Script',
    defaultReason: 'Puede procesar volúmenes altos de forma asíncrona y controlada.',
  },
  {
    id: 'scheduled_script',
    name: 'Scheduled Script',
    defaultReason: 'Puede ejecutar procesos en horarios definidos.',
  },
  {
    id: 'restlet',
    name: 'RESTlet',
    defaultReason: 'Puede exponer o consumir endpoints para integraciones.',
  },
  {
    id: 'custom_record',
    name: 'Registro personalizado',
    defaultReason: 'Puede almacenar configuración, colas o bitácoras de proceso.',
  },
  {
    id: 'external_integration',
    name: 'Integración externa',
    defaultReason: 'Puede conectar NetSuite con sistemas, archivos o servicios externos.',
  },
  {
    id: 'config_record',
    name: 'Registro de configuración',
    defaultReason: 'Puede centralizar parámetros sin recodificar.',
  },
  {
    id: 'error_log',
    name: 'Bitácora de errores',
    defaultReason: 'Puede registrar fallos para revisión posterior.',
  },
  {
    id: 'retry_queue',
    name: 'Cola de reintentos',
    defaultReason: 'Puede reintentar operaciones fallidas de forma controlada.',
  },
  {
    id: 'workflow_action',
    name: 'Acción de workflow / botón UI',
    defaultReason: 'Puede iniciar el proceso desde la interfaz del usuario.',
  },
  {
    id: 'role_permission',
    name: 'Roles y permisos',
    defaultReason: 'Puede restringir consulta y ejecución a perfiles autorizados.',
  },
]
