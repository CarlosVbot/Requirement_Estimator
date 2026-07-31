<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAppStore } from '@/stores/appStore'
import AppHeader from '@/components/common/AppHeader.vue'
import WelcomeView from '@/views/WelcomeView.vue'
import ProjectInfoView from '@/views/ProjectInfoView.vue'
import QuestionnaireView from '@/views/QuestionnaireView.vue'
import ReviewView from '@/views/ReviewView.vue'
import ResultsView from '@/views/ResultsView.vue'
import SettingsView from '@/views/SettingsView.vue'
import AboutView from '@/views/AboutView.vue'

const store = useAppStore()

onMounted(() => {
  void store.init()
})

const saveLabel = computed(() => {
  if (store.saveStatus === 'saving') return 'Guardando…'
  if (store.saveStatus === 'saved') return 'Guardado'
  if (store.saveStatus === 'error') return 'Error al guardar'
  return ''
})

const showProjectNav = computed(() =>
  ['project-info', 'questionnaire', 'review', 'results'].includes(store.view),
)
</script>

<template>
  <div class="app-shell">
    <AppHeader />

    <main class="app-main" tabindex="-1">
      <div v-if="!store.ready" class="muted">Cargando…</div>
      <WelcomeView v-else-if="store.view === 'welcome'" />
      <ProjectInfoView v-else-if="store.view === 'project-info'" />
      <QuestionnaireView v-else-if="store.view === 'questionnaire'" />
      <ReviewView v-else-if="store.view === 'review'" />
      <ResultsView v-else-if="store.view === 'results'" />
      <SettingsView v-else-if="store.view === 'settings'" />
      <AboutView v-else-if="store.view === 'about'" />
    </main>

    <footer v-if="store.ready" class="app-footer">
      <div class="app-footer__left">
        <span
          v-if="saveLabel"
          class="save-indicator"
          :class="{
            'save-indicator--saved': store.saveStatus === 'saved',
            'save-indicator--error': store.saveStatus === 'error',
          }"
          aria-live="polite"
        >
          {{ saveLabel }}
        </span>
        <span v-if="showProjectNav && store.project" class="muted-sm">
          {{ store.progress.percent }}% del cuestionario
        </span>
      </div>
      <div class="app-footer__right">
        <button
          v-if="store.project"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="store.saveNow()"
        >
          Guardar
        </button>
        <button
          v-if="store.view === 'questionnaire'"
          type="button"
          class="btn btn-ghost btn-sm"
          @click="store.goToView('review')"
        >
          Revisar respuestas
        </button>
        <button
          v-if="store.view === 'review'"
          type="button"
          class="btn btn-primary btn-sm"
          @click="store.generateEstimation()"
        >
          Generar estimación
        </button>
      </div>
    </footer>

    <div v-if="store.toastMessage" class="toast" role="status" aria-live="polite">
      {{ store.toastMessage }}
    </div>
  </div>
</template>
