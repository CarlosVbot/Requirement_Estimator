<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useAppStore } from '@/stores/appStore'
import type { EstimationSettings } from '@/models/estimation'

const store = useAppStore()
const form = reactive<EstimationSettings>({ ...store.settings })

watch(
  () => store.settings,
  (s) => Object.assign(form, s),
  { deep: true },
)

async function save(): Promise<void> {
  await store.updateSettings({ ...form })
}

async function restore(): Promise<void> {
  await store.resetSettings()
  Object.assign(form, store.settings)
}
</script>

<template>
  <div>
    <h1 class="view-title">Configuración de estimación</h1>
    <p class="view-lead">
      Ajusta los factores de esfuerzo según la experiencia y velocidad de tu equipo. Los cambios se
      guardan solo en este navegador.
    </p>

    <div class="panel">
      <h2 class="panel-title">Multiplicadores y buffers</h2>
      <div class="two-col">
        <div class="field">
          <label class="field-label" for="hourMultiplier">Multiplicador de horas</label>
          <input
            id="hourMultiplier"
            v-model.number="form.hourMultiplier"
            class="field-input"
            type="number"
            min="0.1"
            max="5"
            step="0.1"
          />
          <span class="field-hint">1 = velocidad base. &gt;1 si el equipo es más lento.</span>
        </div>
        <div class="field">
          <label class="field-label" for="riskBufferPercent">Buffer de riesgo (%)</label>
          <input
            id="riskBufferPercent"
            v-model.number="form.riskBufferPercent"
            class="field-input"
            type="number"
            min="0"
            max="100"
            step="1"
          />
        </div>
        <div class="field">
          <label class="field-label" for="testingPercent">Porcentaje de pruebas (%)</label>
          <input
            id="testingPercent"
            v-model.number="form.testingPercent"
            class="field-input"
            type="number"
            min="0"
            max="100"
            step="1"
          />
        </div>
        <div class="field">
          <label class="field-label" for="minimumDiscoveryHours">
            Horas mínimas de discovery técnico
          </label>
          <input
            id="minimumDiscoveryHours"
            v-model.number="form.minimumDiscoveryHours"
            class="field-input"
            type="number"
            min="1"
            max="40"
            step="0.5"
          />
        </div>
      </div>
    </div>

    <div class="panel">
      <h2 class="panel-title">Factores de tres puntos (PERT)</h2>
      <div class="two-col">
        <div class="field">
          <label class="field-label" for="optimisticFactor">Factor optimista</label>
          <input
            id="optimisticFactor"
            v-model.number="form.optimisticFactor"
            class="field-input"
            type="number"
            min="0.3"
            max="1"
            step="0.05"
          />
          <span class="field-hint">Se multiplica por la estimación más probable.</span>
        </div>
        <div class="field">
          <label class="field-label" for="pessimisticFactor">Factor pesimista</label>
          <input
            id="pessimisticFactor"
            v-model.number="form.pessimisticFactor"
            class="field-input"
            type="number"
            min="1"
            max="3"
            step="0.05"
          />
        </div>
      </div>
    </div>

    <div class="panel">
      <h2 class="panel-title">Horas base por fase</h2>
      <div class="two-col">
        <div class="field">
          <label class="field-label" for="baseAnalysisHours">Análisis y aclaraciones</label>
          <input
            id="baseAnalysisHours"
            v-model.number="form.baseAnalysisHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
        <div class="field">
          <label class="field-label" for="baseDesignHours">Diseño técnico</label>
          <input
            id="baseDesignHours"
            v-model.number="form.baseDesignHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
        <div class="field">
          <label class="field-label" for="baseConfigHours">Configuración de NetSuite</label>
          <input
            id="baseConfigHours"
            v-model.number="form.baseConfigHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
        <div class="field">
          <label class="field-label" for="baseDevelopmentHours">Desarrollo</label>
          <input
            id="baseDevelopmentHours"
            v-model.number="form.baseDevelopmentHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
        <div class="field">
          <label class="field-label" for="baseErrorHandlingHours">Manejo de errores</label>
          <input
            id="baseErrorHandlingHours"
            v-model.number="form.baseErrorHandlingHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
        <div class="field">
          <label class="field-label" for="documentationHours">Documentación</label>
          <input
            id="documentationHours"
            v-model.number="form.documentationHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
        <div class="field">
          <label class="field-label" for="deploymentHours">Despliegue</label>
          <input
            id="deploymentHours"
            v-model.number="form.deploymentHours"
            class="field-input"
            type="number"
            min="0"
            step="0.5"
          />
        </div>
      </div>
    </div>

    <div class="panel">
      <h2 class="panel-title">Preferencias</h2>
      <div class="field">
        <label class="field-label" for="defaultConsultantName">
          Nombre predeterminado de consultor o empresa
        </label>
        <input
          id="defaultConsultantName"
          v-model="form.defaultConsultantName"
          class="field-input"
          type="text"
          placeholder="Ej.: Ana López / ACME Consulting"
        />
      </div>
      <label class="row" style="gap: 8px; cursor: pointer">
        <input v-model="form.includeTechnicalInExport" type="checkbox" />
        <span>Incluir “Posible enfoque técnico” en la exportación TXT</span>
      </label>
    </div>

    <div class="row">
      <button type="button" class="btn btn-primary" @click="save">Guardar</button>
      <button type="button" class="btn btn-secondary" @click="restore">
        Restaurar valores predeterminados
      </button>
      <button type="button" class="btn btn-ghost" @click="store.goToView('welcome')">
        Volver
      </button>
    </div>
  </div>
</template>
