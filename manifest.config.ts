import { defineManifest } from '@crxjs/vite-plugin'

export default defineManifest({
  manifest_version: 3,
  name: 'SuiteScope — NetSuite Requirement & Effort Estimator',
  short_name: 'SuiteScope',
  version: '1.0.0',
  description:
    'Guía a consultores funcionales de NetSuite para capturar prerequerimientos y generar estimaciones preliminares de esfuerzo.',
  permissions: ['storage'],
  action: {
    default_popup: 'index.html',
    default_title: 'SuiteScope',
    default_icon: {
      '16': 'icons/icon16.png',
      '32': 'icons/icon32.png',
      '48': 'icons/icon48.png',
      '128': 'icons/icon128.png',
    },
  },
  icons: {
    '16': 'icons/icon16.png',
    '32': 'icons/icon32.png',
    '48': 'icons/icon48.png',
    '128': 'icons/icon128.png',
  },
})
