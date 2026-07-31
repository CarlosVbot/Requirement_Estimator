<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'

const store = useAppStore()

const projectLabel = computed(() => {
  const title = store.project?.info.title?.trim()
  return title || 'Sin proyecto activo'
})

function goWelcome(): void {
  store.goToView('welcome')
}

function goSettings(): void {
  store.goToView('settings')
}

function goAbout(): void {
  store.goToView('about')
}

async function toggleTheme(): Promise<void> {
  await store.setTheme(store.theme === 'dark' ? 'light' : 'dark')
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__brand">
      <button
        type="button"
        class="app-header__logo"
        aria-label="Ir al inicio de SuiteScope"
        @click="goWelcome"
      >
        SS
      </button>
      <div style="min-width: 0">
        <div class="app-header__title">SuiteScope</div>
        <div class="app-header__subtitle" :title="projectLabel">{{ projectLabel }}</div>
      </div>
    </div>
    <div class="app-header__actions">
      <button
        type="button"
        class="btn btn-ghost btn-sm"
        :aria-label="store.theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
        @click="toggleTheme"
      >
        {{ store.theme === 'dark' ? 'Claro' : 'Oscuro' }}
      </button>
      <button type="button" class="btn btn-ghost btn-sm" @click="goSettings">
        Configuración
      </button>
      <button type="button" class="btn btn-ghost btn-sm" @click="goAbout">
        Acerca de
      </button>
    </div>
  </header>
</template>
