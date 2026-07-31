<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/appStore'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { parseProjectJson } from '@/services/importService'

const store = useAppStore()
const deleteTarget = ref<{ id: string; title: string } | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const importError = ref('')

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

function statusLabel(status: string): string {
  if (status === 'estimated') return 'Estimado'
  if (status === 'reviewed') return 'Revisado'
  return 'Borrador'
}

async function onDeleteConfirm(): Promise<void> {
  if (!deleteTarget.value) return
  await store.removeProject(deleteTarget.value.id)
  deleteTarget.value = null
}

function triggerImport(): void {
  importError.value = ''
  fileInput.value?.click()
}

async function onImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const text = await file.text()
    const result = parseProjectJson(text)
    if (!result.ok || !result.project) {
      importError.value = result.errors.join(' ') || 'No se pudo importar el archivo.'
      return
    }
    store.importProject(result.project)
  } catch {
    importError.value = 'No se pudo leer el archivo.'
  }
}
</script>

<template>
  <div>
    <h1 class="view-title">SuiteScope</h1>
    <p class="view-lead">
      Convierte una reunión funcional en un prerequerimiento claro y estimable.
    </p>

    <div class="panel">
      <p style="margin: 0 0 8px">
        Responde preguntas sencillas sobre la necesidad del cliente. SuiteScope identificará
        riesgos, información pendiente y un rango preliminar de horas.
      </p>
      <p class="disclaimer" style="margin-bottom: 0">
        SuiteScope genera estimaciones preliminares. Los resultados deben ser revisados por un
        desarrollador antes de comprometer fechas o costos.
      </p>
    </div>

    <div class="row" style="margin-bottom: 14px; flex-wrap: wrap">
      <button type="button" class="btn btn-primary" @click="store.startNewProject()">
        Nuevo requerimiento
      </button>
      <button
        type="button"
        class="btn btn-secondary"
        :disabled="!store.project && store.recentProjects.length === 0"
        @click="store.continueDraft()"
      >
        Continuar borrador
      </button>
      <button type="button" class="btn btn-ghost" @click="triggerImport">
        Importar JSON
      </button>
      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="sr-only"
        @change="onImportFile"
      />
    </div>

    <div v-if="importError" class="alert alert-error" role="alert">{{ importError }}</div>

    <h2 class="panel-title" style="margin-top: 4px">Proyectos recientes</h2>
    <div v-if="store.recentProjects.length === 0" class="panel muted">
      Aún no hay proyectos guardados en este navegador.
    </div>
    <div v-else class="project-list">
      <div v-for="p in store.recentProjects" :key="p.id" class="project-item">
        <button type="button" class="project-item__main btn" @click="store.resumeProject(p.id)">
          <div class="project-item__title">{{ p.title }}</div>
          <div class="project-item__meta">
            <span v-if="p.clientName">{{ p.clientName }} · </span>
            {{ formatDate(p.updatedAt) }} · {{ statusLabel(p.status) }}
          </div>
        </button>
        <div class="project-item__actions">
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :aria-label="`Duplicar ${p.title}`"
            @click="store.duplicateProject(p.id)"
          >
            Duplicar
          </button>
          <button
            type="button"
            class="btn btn-danger btn-sm"
            :aria-label="`Eliminar ${p.title}`"
            @click="deleteTarget = { id: p.id, title: p.title }"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>

    <p class="muted-sm" style="margin-top: 14px">
      Tus requerimientos y configuraciones se almacenan únicamente en este navegador. SuiteScope no
      envía información a servidores externos.
    </p>

    <ConfirmDialog
      v-if="deleteTarget"
      title="Eliminar proyecto"
      :message="`¿Seguro que deseas eliminar «${deleteTarget.title}»? Esta acción no se puede deshacer.`"
      confirm-label="Eliminar"
      danger
      @confirm="onDeleteConfirm"
      @cancel="deleteTarget = null"
    />
  </div>
</template>
