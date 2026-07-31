<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppStore } from '@/stores/appStore'
import KofiButton from '@/components/common/KofiButton.vue'
import {
  COMPLEXITY_LABELS,
  CONFIDENCE_LABELS,
  SEVERITY_LABELS,
} from '@/config/defaultSettings'
import {
  copyToClipboard,
  downloadPrerequirement,
  generatePrerequirementTxt,
} from '@/services/exportService'
import { serializeProjectForExport } from '@/services/importService'
import { buildJsonExportFilename } from '@/utils/filename'
import { downloadTextFile } from '@/services/exportService'

const store = useAppStore()
const outOfScopeDraft = ref('')
const showTech = ref(false)

const bundle = computed(() => store.estimationBundle)
const result = computed(() => bundle.value?.result)

const confidenceClass = computed(() => {
  const label = result.value?.confidenceLabel
  if (label === 'high') return 'badge-success'
  if (label === 'medium') return 'badge-info'
  if (label === 'low') return 'badge-warning'
  return 'badge-error'
})

function refreshBundleOutOfScope(items: string[]): void {
  store.setOutOfScope(items)
  if (store.estimationBundle) {
    store.estimationBundle.outOfScope = items
  }
}

function addOutOfScope(): void {
  const text = outOfScopeDraft.value.trim()
  if (!text || !store.project) return
  const next = [...store.project.outOfScope, text]
  refreshBundleOutOfScope(next)
  outOfScopeDraft.value = ''
}

function removeOutOfScope(index: number): void {
  if (!store.project) return
  const next = store.project.outOfScope.filter((_, i) => i !== index)
  refreshBundleOutOfScope(next)
}

function onDownloadTxt(): void {
  if (!store.project || !bundle.value) return
  const filename = downloadPrerequirement(store.project, bundle.value, store.settings)
  store.showToast(`Descargado: ${filename}`)
}

async function onCopy(): Promise<void> {
  if (!store.project || !bundle.value) return
  const text = generatePrerequirementTxt(store.project, bundle.value, store.settings)
  const ok = await copyToClipboard(text)
  store.showToast(ok ? 'Copiado al portapapeles' : 'No se pudo copiar')
}

function onExportJson(): void {
  if (!store.project) return
  const json = serializeProjectForExport(store.project)
  const filename = buildJsonExportFilename(store.project.info.title)
  downloadTextFile(json, filename)
  store.showToast(`JSON exportado: ${filename}`)
}

function startOver(): void {
  store.startNewProject()
}
</script>

<template>
  <div v-if="store.project && result && bundle">
    <h1 class="view-title">Estimación preliminar</h1>
    <p class="view-lead">
      Resultados orientativos basados en tus respuestas. No constituyen un compromiso de fechas ni
      costos.
    </p>

    <div class="alert alert-warning" role="status">
      Esta es una estimación preliminar. Debe ser validada por un desarrollador experimentado antes
      de comprometer fechas o costos.
    </div>

    <div v-if="result.insufficientInformation" class="alert alert-error" role="alert">
      <strong>No existe información suficiente para emitir una estimación confiable.</strong>
      <p style="margin: 6px 0 0">
        Se recomienda realizar primero un análisis técnico de
        {{ result.discoveryRecommendationHours?.min }}–{{ result.discoveryRecommendationHours?.max }}
        horas.
      </p>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-card__label">Rango preliminar</div>
        <div class="stat-card__value">{{ result.rangeLow }}–{{ result.rangeHigh }} h</div>
        <div class="stat-card__sub">Esperado PERT: {{ result.threePoint.expected }} h</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__label">Confianza</div>
        <div class="stat-card__value">
          <span class="badge" :class="confidenceClass">
            {{ CONFIDENCE_LABELS[result.confidenceLabel] }}
          </span>
        </div>
        <div class="stat-card__sub">{{ result.confidenceScore }}%</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__label">Complejidad</div>
        <div class="stat-card__value" style="font-size: 15px">
          {{ COMPLEXITY_LABELS[result.complexityLevel] }}
        </div>
        <div class="stat-card__sub">{{ result.complexityPoints }} puntos</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__label">Buffer de riesgo</div>
        <div class="stat-card__value" style="font-size: 15px">
          {{ result.riskBufferPercent }}%
        </div>
        <div class="stat-card__sub">{{ result.riskBufferHours }} h aplicadas</div>
      </div>
    </div>

    <section class="panel">
      <h2 class="panel-title">Resumen ejecutivo</h2>
      <p><strong>Título:</strong> {{ result.summary.projectTitle }}</p>
      <p><strong>Necesidad:</strong> {{ result.summary.clientNeed }}</p>
      <p><strong>Resultado deseado:</strong> {{ result.summary.desiredOutcome }}</p>
      <p><strong>Usuarios:</strong> {{ result.summary.mainUsers.join('; ') || 'No especificado' }}</p>
      <p>
        <strong>Registros:</strong>
        {{ result.summary.mainRecords.join('; ') || 'No especificado' }}
      </p>
      <p>
        <strong>Acciones:</strong>
        {{ result.summary.mainActions.join('; ') || 'No especificado' }}
      </p>
      <p>
        <strong>Dependencias externas:</strong>
        {{ result.summary.externalDependencies.join('; ') }}
      </p>
    </section>

    <section class="panel">
      <h2 class="panel-title">Clasificación preliminar</h2>
      <p class="muted-sm" style="margin-top: 0">
        Orientativa — no es definitiva. Debe validarse en el análisis técnico.
      </p>
      <div class="row" style="flex-wrap: wrap">
        <span
          v-for="label in result.classificationLabels"
          :key="label"
          class="badge badge-info"
        >
          {{ label }}
        </span>
      </div>
    </section>

    <section class="panel">
      <h2 class="panel-title">Desglose por fase</h2>
      <table class="phase-table">
        <thead>
          <tr>
            <th>Fase</th>
            <th>Optimista</th>
            <th>Más probable</th>
            <th>Pesimista</th>
            <th>Esperado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="phase in result.phases" :key="phase.id">
            <td>{{ phase.label }}</td>
            <td>{{ phase.optimistic }} h</td>
            <td>{{ phase.mostLikely }} h</td>
            <td>{{ phase.pessimistic }} h</td>
            <td>{{ phase.expected }} h</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="panel">
      <h2 class="panel-title">Riesgos</h2>
      <div v-if="bundle.risks.length === 0" class="muted">
        No se identificaron riesgos específicos con la información actual.
      </div>
      <div v-else class="stack">
        <div
          v-for="risk in bundle.risks"
          :key="risk.id"
          class="risk-item"
          :class="`severity-${risk.severity}`"
        >
          <div class="row-between">
            <strong>{{ risk.title }}</strong>
            <span class="badge">{{ SEVERITY_LABELS[risk.severity] }}</span>
          </div>
          <p style="margin: 6px 0">{{ risk.explanation }}</p>
          <p class="muted-sm" style="margin: 0">
            Relacionado: {{ risk.relatedAnswer }}
          </p>
          <p style="margin: 6px 0 0">
            <strong>Acción:</strong> {{ risk.recommendedAction }}
          </p>
        </div>
      </div>
    </section>

    <section class="panel">
      <h2 class="panel-title">Información faltante</h2>
      <ul v-if="bundle.pendingQuestions.length" style="margin: 0; padding-left: 18px">
        <li v-for="q in bundle.pendingQuestions" :key="q.id" style="margin-bottom: 4px">
          {{ q.text }}
        </li>
      </ul>
      <p v-else class="muted" style="margin: 0">No hay preguntas pendientes detectadas.</p>
    </section>

    <section class="panel">
      <h2 class="panel-title">Supuestos</h2>
      <ul style="margin: 0; padding-left: 18px">
        <li v-for="a in bundle.assumptions" :key="a.id" style="margin-bottom: 4px">
          {{ a.text }}
        </li>
      </ul>
    </section>

    <section class="panel">
      <h2 class="panel-title">Fuera de alcance</h2>
      <ul style="margin: 0 0 8px; padding-left: 18px">
        <li v-for="(item, index) in store.project.outOfScope" :key="index" style="margin-bottom: 4px">
          {{ item }}
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :aria-label="`Quitar: ${item}`"
            @click="removeOutOfScope(index)"
          >
            Quitar
          </button>
        </li>
      </ul>
      <div class="row">
        <input
          v-model="outOfScopeDraft"
          class="field-input"
          type="text"
          placeholder="Agregar exclusión…"
          aria-label="Nueva exclusión de alcance"
          @keydown.enter.prevent="addOutOfScope"
        />
        <button type="button" class="btn btn-secondary btn-sm" @click="addOutOfScope">
          Agregar
        </button>
      </div>
    </section>

    <section class="panel">
      <h2 class="panel-title">Factores que afectaron la estimación</h2>
      <ul style="margin: 0; padding-left: 18px">
        <li v-for="(f, i) in result.factorsApplied" :key="i">{{ f }}</li>
      </ul>
    </section>

    <details class="tech-details" :open="showTech" @toggle="showTech = ($event.target as HTMLDetailsElement).open">
      <summary>Posible enfoque técnico</summary>
      <p class="muted-sm">
        Orientación para desarrolladores. Cada ítem debe ser validado durante el análisis técnico.
      </p>
      <ul style="margin: 0; padding-left: 18px">
        <li v-for="t in result.technicalComponents" :key="t.id" style="margin-bottom: 6px">
          <strong>{{ t.name }}</strong> — {{ t.reason }}
        </li>
      </ul>
      <p v-if="result.technicalComponents.length === 0" class="muted">
        Sin componentes técnicos sugeridos con la información actual.
      </p>
    </details>

    <div class="row" style="margin-top: 14px; flex-wrap: wrap">
      <button type="button" class="btn btn-primary" @click="onDownloadTxt">
        Descargar prerequerimiento TXT
      </button>
      <button type="button" class="btn btn-secondary" @click="onCopy">
        Copiar al portapapeles
      </button>
      <button type="button" class="btn btn-secondary" @click="onExportJson">
        Exportar JSON
      </button>
      <button type="button" class="btn btn-ghost" @click="store.goToView('review')">
        Revisar respuestas
      </button>
      <button type="button" class="btn btn-ghost" @click="startOver">
        Empezar de nuevo
      </button>
    </div>

    <div class="kofi-footer">
      <KofiButton size="sm" />
    </div>
  </div>
</template>
