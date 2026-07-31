import { DEFAULT_SETTINGS, MAX_RECENT_PROJECTS } from '@/config/defaultSettings'
import type { EstimationSettings } from '@/models/estimation'
import {
  STORAGE_VERSION,
  type Project,
  type ProjectSummary,
  type StoredData,
} from '@/models/project'

const STORAGE_KEY = 'suitescope_data'

const memoryFallback: { data: StoredData | null } = { data: null }

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage?.local
}

function createDefaultStoredData(): StoredData {
  return {
    version: STORAGE_VERSION,
    projects: [],
    currentProjectId: null,
    settings: { ...DEFAULT_SETTINGS },
    theme: 'dark',
  }
}

async function readRaw(): Promise<StoredData> {
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        const data = result[STORAGE_KEY] as StoredData | undefined
        if (!data || typeof data !== 'object') {
          resolve(createDefaultStoredData())
          return
        }
        resolve(migrate(data))
      })
    })
  }
  if (memoryFallback.data) return memoryFallback.data
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as StoredData
      return migrate(parsed)
    }
  } catch {
    // ignore
  }
  return createDefaultStoredData()
}

async function writeRaw(data: StoredData): Promise<void> {
  data.version = STORAGE_VERSION
  if (hasChromeStorage()) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [STORAGE_KEY]: data }, () => {
        if (chrome.runtime?.lastError) {
          reject(new Error(chrome.runtime.lastError.message))
          return
        }
        resolve()
      })
    })
  }
  memoryFallback.data = data
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // ignore quota errors in dev
  }
}

function migrate(data: StoredData): StoredData {
  const base = createDefaultStoredData()
  return {
    version: STORAGE_VERSION,
    projects: Array.isArray(data.projects) ? data.projects : [],
    currentProjectId: data.currentProjectId ?? null,
    settings: { ...base.settings, ...(data.settings ?? {}) },
    theme: data.theme === 'light' ? 'light' : 'dark',
  }
}

export async function loadStoredData(): Promise<StoredData> {
  return readRaw()
}

export async function saveStoredData(data: StoredData): Promise<void> {
  // Keep recent history limited
  const sorted = [...data.projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )
  data.projects = sorted.slice(0, MAX_RECENT_PROJECTS)
  await writeRaw(data)
}

export async function listProjectSummaries(): Promise<ProjectSummary[]> {
  const data = await readRaw()
  return data.projects
    .map((p) => ({
      id: p.id,
      title: p.info.title || 'Sin título',
      clientName: p.info.clientName || '',
      updatedAt: p.updatedAt,
      status: p.status,
    }))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export async function getProject(id: string): Promise<Project | null> {
  const data = await readRaw()
  return data.projects.find((p) => p.id === id) ?? null
}

export async function upsertProject(project: Project): Promise<void> {
  const data = await readRaw()
  project.updatedAt = new Date().toISOString()
  const index = data.projects.findIndex((p) => p.id === project.id)
  if (index >= 0) data.projects[index] = project
  else data.projects.unshift(project)
  data.currentProjectId = project.id
  await saveStoredData(data)
}

export async function deleteProject(id: string): Promise<void> {
  const data = await readRaw()
  data.projects = data.projects.filter((p) => p.id !== id)
  if (data.currentProjectId === id) data.currentProjectId = null
  await saveStoredData(data)
}

export async function getSettings(): Promise<EstimationSettings> {
  const data = await readRaw()
  return { ...DEFAULT_SETTINGS, ...data.settings }
}

export async function saveSettings(settings: EstimationSettings): Promise<void> {
  const data = await readRaw()
  data.settings = settings
  await writeRaw(data)
}

export async function getTheme(): Promise<'dark' | 'light'> {
  const data = await readRaw()
  return data.theme
}

export async function saveTheme(theme: 'dark' | 'light'): Promise<void> {
  const data = await readRaw()
  data.theme = theme
  await writeRaw(data)
}

export async function getCurrentProjectId(): Promise<string | null> {
  const data = await readRaw()
  return data.currentProjectId
}

export async function setCurrentProjectId(id: string | null): Promise<void> {
  const data = await readRaw()
  data.currentProjectId = id
  await writeRaw(data)
}
