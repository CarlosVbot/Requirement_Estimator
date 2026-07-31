<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import ProgressBar from '@/components/common/ProgressBar.vue'
import QuestionBlock from '@/components/questionnaire/QuestionBlock.vue'
import { isEmptyAnswer } from '@/utils/answers'

const store = useAppStore()

const section = computed(() =>
  store.sections.find((s) => s.id === store.currentSectionId) ?? store.sections[0],
)

const sectionDone = computed(() => {
  return store.sections.map((s, index) => {
    const qs = store.visibleQuestions.filter(
      (q) => q.sectionId === s.id && q.type !== 'criteria' && q.type !== 'record_details',
    )
    const answered = qs.every((q) => !isEmptyAnswer(store.project?.answers[q.id]))
    return {
      id: s.id,
      title: s.title,
      index,
      done: qs.length > 0 && answered,
      active: index === (store.project?.currentSectionIndex ?? 0),
    }
  })
})

function ensureCriteriaSeed(): void {
  if (!store.project) return
  if (
    store.currentSectionId === 'acceptance' &&
    store.project.acceptanceCriteria.length === 0
  ) {
    // Light seed so the editor is usable before full estimation
    store.setAcceptanceCriteria([
      {
        id: 'ac_record_created',
        text: 'El registro se crea correctamente con los datos esperados.',
        source: 'suggested',
        selected: true,
      },
      {
        id: 'ac_errors_logged',
        text: 'Los errores se registran de forma revisable.',
        source: 'suggested',
        selected: true,
      },
      {
        id: 'ac_auth_users',
        text: 'Los usuarios autorizados pueden ejecutar el proceso.',
        source: 'suggested',
        selected: true,
      },
      {
        id: 'ac_no_duplicates',
        text: 'No se crean registros duplicados al repetir la operación.',
        source: 'suggested',
        selected: false,
      },
      {
        id: 'ac_notifications',
        text: 'Se envían las notificaciones acordadas.',
        source: 'suggested',
        selected: false,
      },
    ])
  }
}

ensureCriteriaSeed()
</script>

<template>
  <div v-if="store.project">
    <h1 class="view-title">Cuestionario</h1>
    <p class="view-lead">
      Sección: <strong>{{ section?.title }}</strong>
      <span v-if="section?.description"> — {{ section.description }}</span>
    </p>

    <ProgressBar
      :percent="store.progress.percent"
      label="Avance del cuestionario"
      :detail="`${store.progress.current}/${store.progress.total} · ${store.progress.percent}%`"
    />

    <div class="section-nav" style="margin-top: 12px" role="navigation" aria-label="Secciones">
      <button
        v-for="s in sectionDone"
        :key="s.id"
        type="button"
        class="section-chip"
        :class="{ 'is-active': s.active, 'is-done': s.done && !s.active }"
        @click="store.goToSection(s.index)"
      >
        {{ s.index + 1 }}. {{ s.title }}
      </button>
    </div>

    <QuestionBlock
      v-for="q in store.questionsInCurrentSection"
      :key="q.id"
      :question="q"
      :model-value="store.project.answers[q.id] ?? (q.type === 'multi' ? [] : null)"
      :record-details="store.project.recordDetails"
      :criteria="store.project.acceptanceCriteria"
      :selected-record-ids="store.project.answers.records_types ?? null"
      @update:model-value="store.setAnswer(q.id, $event)"
      @update:record-details="store.setRecordDetails($event)"
      @update:criteria="store.setAcceptanceCriteria($event)"
    />

    <div class="row-between" style="margin-top: 8px">
      <button type="button" class="btn btn-secondary" @click="store.prevSection()">
        Anterior
      </button>
      <div class="row">
        <button type="button" class="btn btn-ghost" @click="store.goToView('review')">
          Revisar respuestas
        </button>
        <button type="button" class="btn btn-primary" @click="store.nextSection()">
          {{
            (store.project.currentSectionIndex ?? 0) >= store.sections.length - 1
              ? 'Revisar respuestas'
              : 'Siguiente'
          }}
        </button>
      </div>
    </div>
  </div>
</template>
