<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import { formatAnswerForDisplay, isEmptyAnswer, isUnknownAnswer } from '@/utils/answers'
import { SECTIONS } from '@/config/questions'

const store = useAppStore()

const groups = computed(() => {
  if (!store.project) return []
  return SECTIONS.map((section) => {
    const questions = store.visibleQuestions.filter(
      (q) => q.sectionId === section.id && q.type !== 'criteria' && q.type !== 'record_details',
    )
    return {
      section,
      items: questions.map((q) => {
        const value = store.project!.answers[q.id]
        const empty = isEmptyAnswer(value)
        const unknown = isUnknownAnswer(value)
        return {
          id: q.id,
          text: q.text,
          display: empty ? 'Sin respuesta' : formatAnswerForDisplay(q.id, value),
          flag: (q.required === true && empty) || unknown,
        }
      }),
    }
  }).filter((g) => g.items.length > 0)
})

const warningCount = computed(
  () => groups.value.reduce((n, g) => n + g.items.filter((i) => i.flag).length, 0),
)

function editSection(sectionId: string): void {
  const index = SECTIONS.findIndex((s) => s.id === sectionId)
  if (index >= 0) store.goToSection(index)
  store.goToView('questionnaire')
}
</script>

<template>
  <div v-if="store.project">
    <h1 class="view-title">Revisar respuestas</h1>
    <p class="view-lead">
      Verifica la información antes de generar la estimación preliminar.
    </p>

    <div v-if="warningCount > 0" class="alert alert-warning" role="status">
      Hay {{ warningCount }} respuesta(s) vacía(s) o marcada(s) como “No lo sé”. Esto reduce la
      confianza de la estimación y generará preguntas pendientes.
    </div>

    <div class="panel">
      <h2 class="panel-title">Proyecto</h2>
      <p style="margin: 0">
        <strong>{{ store.project.info.title || 'Sin título' }}</strong>
      </p>
      <p class="muted-sm" style="margin: 4px 0 0">
        {{ store.project.info.shortDescription || store.project.info.businessProblem || 'Sin descripción' }}
      </p>
    </div>

    <div v-for="group in groups" :key="group.section.id" class="panel">
      <div class="row-between" style="margin-bottom: 8px">
        <h2 class="panel-title" style="margin: 0">{{ group.section.title }}</h2>
        <button type="button" class="btn btn-ghost btn-sm" @click="editSection(group.section.id)">
          Editar
        </button>
      </div>
      <div class="stack">
        <div v-for="item in group.items" :key="item.id">
          <div class="muted-sm">{{ item.text }}</div>
          <div :class="{ 'badge-warning': item.flag }" style="margin-top: 2px">
            <span v-if="item.flag" class="badge badge-warning" style="margin-right: 6px">
              Pendiente
            </span>
            {{ item.display }}
          </div>
        </div>
      </div>
    </div>

    <div class="row-between">
      <button type="button" class="btn btn-secondary" @click="store.goToView('questionnaire')">
        Anterior
      </button>
      <button type="button" class="btn btn-primary" @click="store.requestEstimation()">
        Generar estimación
      </button>
    </div>
  </div>
</template>
