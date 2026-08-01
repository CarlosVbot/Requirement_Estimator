import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DEFAULT_SETTINGS } from '@/config/defaultSettings'
import { QUESTIONS, SECTIONS } from '@/config/questions'
import { DEFAULT_OUT_OF_SCOPE } from '@/config/estimationRules'
import type { EstimationSettings } from '@/models/estimation'
import {
  createEmptyProject,
  type AppView,
  type Project,
  type ProjectInfo,
  type ProjectSummary,
} from '@/models/project'
import type { AcceptanceCriterion, AnswerValue, RecordDetail } from '@/models/question'
import {
  estimateProject,
  getQuestionnaireProgress,
  type EstimationBundle,
} from '@/services/estimationService'
import {
  deleteProject as storageDeleteProject,
  getProject,
  listProjectSummaries,
  loadStoredData,
  saveSettings as storageSaveSettings,
  saveTheme,
  upsertProject,
} from '@/services/storageService'
import { getVisibleQuestions, isQuestionVisible } from '@/utils/answers'

export const useAppStore = defineStore('app', () => {
  const ready = ref(false)
  const view = ref<AppView>('welcome')
  const theme = ref<'dark' | 'light'>('dark')
  const settings = ref<EstimationSettings>({ ...DEFAULT_SETTINGS })
  const project = ref<Project | null>(null)
  const recentProjects = ref<ProjectSummary[]>([])
  const estimationBundle = ref<EstimationBundle | null>(null)
  const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const toastMessage = ref('')
  const estimationConfirmationOpen = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | null = null

  const visibleQuestions = computed(() =>
    project.value ? getVisibleQuestions(project.value.answers) : [],
  )

  const progress = computed(() =>
    project.value
      ? getQuestionnaireProgress(project.value.answers)
      : { current: 0, total: 1, percent: 0, sectionIndex: 0, sectionTitle: '' },
  )

  const currentSectionId = computed(() => {
    if (!project.value) return SECTIONS[0]?.id ?? ''
    const idx = Math.min(project.value.currentSectionIndex, SECTIONS.length - 1)
    return SECTIONS[idx]?.id ?? SECTIONS[0].id
  })

  const questionsInCurrentSection = computed(() =>
    visibleQuestions.value.filter((q) => q.sectionId === currentSectionId.value),
  )

  async function init(): Promise<void> {
    const data = await loadStoredData()
    settings.value = { ...DEFAULT_SETTINGS, ...data.settings }
    theme.value = data.theme
    applyTheme(theme.value)
    recentProjects.value = await listProjectSummaries()

    if (data.currentProjectId) {
      const existing = await getProject(data.currentProjectId)
      if (existing) {
        project.value = existing
      }
    }
    ready.value = true
  }

  function applyTheme(t: 'dark' | 'light'): void {
    document.documentElement.setAttribute('data-theme', t)
  }

  async function setTheme(t: 'dark' | 'light'): Promise<void> {
    theme.value = t
    applyTheme(t)
    await saveTheme(t)
  }

  function showToast(message: string): void {
    toastMessage.value = message
    window.setTimeout(() => {
      if (toastMessage.value === message) toastMessage.value = ''
    }, 2500)
  }

  async function refreshRecent(): Promise<void> {
    recentProjects.value = await listProjectSummaries()
  }

  function scheduleSave(): void {
    if (!project.value) return
    saveStatus.value = 'saving'
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      void persistProject()
    }, 350)
  }

  async function persistProject(): Promise<void> {
    if (!project.value) return
    try {
      await upsertProject(project.value)
      saveStatus.value = 'saved'
      await refreshRecent()
    } catch {
      saveStatus.value = 'error'
    }
  }

  async function saveNow(): Promise<void> {
    if (saveTimer) clearTimeout(saveTimer)
    await persistProject()
    showToast('Proyecto guardado')
  }

  function startNewProject(): void {
    const p = createEmptyProject()
    if (settings.value.defaultConsultantName) {
      p.info.consultantName = settings.value.defaultConsultantName
    }
    p.outOfScope = [...DEFAULT_OUT_OF_SCOPE]
    project.value = p
    estimationBundle.value = null
    view.value = 'project-info'
    scheduleSave()
  }

  async function resumeProject(id: string): Promise<void> {
    const existing = await getProject(id)
    if (!existing) {
      showToast('No se encontró el proyecto')
      return
    }
    project.value = existing
    estimationBundle.value = existing.lastEstimation
      ? {
          result: existing.lastEstimation,
          risks: [],
          pendingQuestions: [],
          assumptions: [],
          suggestedCriteria: existing.acceptanceCriteria,
          outOfScope: existing.outOfScope,
        }
      : null
    view.value = existing.status === 'estimated' ? 'results' : 'project-info'
  }

  async function continueDraft(): Promise<void> {
    if (project.value) {
      view.value = 'project-info'
      return
    }
    if (recentProjects.value.length > 0) {
      await resumeProject(recentProjects.value[0].id)
    }
  }

  async function duplicateProject(id: string): Promise<void> {
    const existing = await getProject(id)
    if (!existing) return
    const copy = createEmptyProject({
      info: {
        ...existing.info,
        title: `${existing.info.title || 'Proyecto'} (copia)`,
      },
      answers: { ...existing.answers },
      recordDetails: existing.recordDetails.map((r) => ({ ...r })),
      acceptanceCriteria: existing.acceptanceCriteria.map((c) => ({ ...c })),
      outOfScope: [...existing.outOfScope],
      customAssumptions: [...existing.customAssumptions],
      status: 'draft',
      lastEstimation: null,
      currentSectionIndex: existing.currentSectionIndex,
      currentQuestionIndex: existing.currentQuestionIndex,
    })
    project.value = copy
    estimationBundle.value = null
    await persistProject()
    view.value = 'project-info'
    showToast('Proyecto duplicado')
  }

  async function removeProject(id: string): Promise<void> {
    await storageDeleteProject(id)
    if (project.value?.id === id) {
      project.value = null
      estimationBundle.value = null
      view.value = 'welcome'
    }
    await refreshRecent()
    showToast('Proyecto eliminado')
  }

  function updateInfo<K extends keyof ProjectInfo>(key: K, value: ProjectInfo[K]): void {
    if (!project.value) return
    project.value.info[key] = value
    scheduleSave()
  }

  function setAnswer(questionId: string, value: AnswerValue): void {
    if (!project.value) return
    project.value.answers[questionId] = value
    // Drop answers for questions that became hidden
    for (const q of QUESTIONS) {
      if (!isQuestionVisible(q, project.value.answers) && q.id in project.value.answers) {
        if (q.id !== questionId) {
          delete project.value.answers[q.id]
        }
      }
    }
    scheduleSave()
  }

  function setRecordDetails(details: RecordDetail[]): void {
    if (!project.value) return
    project.value.recordDetails = details
    scheduleSave()
  }

  function setAcceptanceCriteria(criteria: AcceptanceCriterion[]): void {
    if (!project.value) return
    project.value.acceptanceCriteria = criteria
    scheduleSave()
  }

  function setOutOfScope(items: string[]): void {
    if (!project.value) return
    project.value.outOfScope = items
    scheduleSave()
  }

  function goToView(next: AppView): void {
    view.value = next
  }

  function goToSection(index: number): void {
    if (!project.value) return
    project.value.currentSectionIndex = Math.max(0, Math.min(SECTIONS.length - 1, index))
    scheduleSave()
  }

  function nextSection(): void {
    if (!project.value) return
    if (project.value.currentSectionIndex < SECTIONS.length - 1) {
      project.value.currentSectionIndex += 1
      scheduleSave()
    } else {
      view.value = 'review'
    }
  }

  function prevSection(): void {
    if (!project.value) return
    if (project.value.currentSectionIndex > 0) {
      project.value.currentSectionIndex -= 1
      scheduleSave()
    } else {
      view.value = 'project-info'
    }
  }

  function requestEstimation(): void {
    if (!project.value) return
    estimationConfirmationOpen.value = true
  }

  function cancelEstimation(): void {
    estimationConfirmationOpen.value = false
  }

  function generateEstimation(): void {
    if (!project.value) return
    estimationConfirmationOpen.value = false
    const bundle = estimateProject(project.value, settings.value)
    // Merge suggested criteria into project if empty selections
    if (project.value.acceptanceCriteria.length === 0) {
      project.value.acceptanceCriteria = bundle.suggestedCriteria
    } else {
      // merge new suggestions
      const existingTexts = new Set(project.value.acceptanceCriteria.map((c) => c.text))
      for (const c of bundle.suggestedCriteria) {
        if (!existingTexts.has(c.text)) {
          project.value.acceptanceCriteria.push(c)
        }
      }
    }
    if (project.value.outOfScope.length === 0) {
      project.value.outOfScope = bundle.outOfScope
    }
    estimationBundle.value = {
      ...bundle,
      suggestedCriteria: project.value.acceptanceCriteria,
      outOfScope: project.value.outOfScope,
    }
    project.value.lastEstimation = bundle.result
    project.value.status = 'estimated'
    view.value = 'results'
    scheduleSave()
  }

  async function updateSettings(next: EstimationSettings): Promise<void> {
    settings.value = next
    await storageSaveSettings(next)
    showToast('Configuración guardada')
  }

  async function resetSettings(): Promise<void> {
    settings.value = { ...DEFAULT_SETTINGS }
    await storageSaveSettings(settings.value)
    showToast('Valores predeterminados restaurados')
  }

  function importProject(p: Project): void {
    project.value = p
    estimationBundle.value = null
    view.value = 'project-info'
    scheduleSave()
    showToast('Proyecto importado')
  }

  function resetCurrentProject(): void {
    project.value = null
    estimationBundle.value = null
    view.value = 'welcome'
  }

  return {
    ready,
    view,
    theme,
    settings,
    project,
    recentProjects,
    estimationBundle,
    saveStatus,
    toastMessage,
    estimationConfirmationOpen,
    visibleQuestions,
    progress,
    currentSectionId,
    questionsInCurrentSection,
    sections: SECTIONS,
    init,
    setTheme,
    showToast,
    startNewProject,
    resumeProject,
    continueDraft,
    duplicateProject,
    removeProject,
    updateInfo,
    setAnswer,
    setRecordDetails,
    setAcceptanceCriteria,
    setOutOfScope,
    goToView,
    goToSection,
    nextSection,
    prevSection,
    requestEstimation,
    cancelEstimation,
    generateEstimation,
    updateSettings,
    resetSettings,
    importProject,
    saveNow,
    persistProject,
    resetCurrentProject,
    refreshRecent,
  }
})
