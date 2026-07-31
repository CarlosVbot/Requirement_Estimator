<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' },
)

const KOFI_URL = 'https://ko-fi.com/E6W7243KBT'

function openKofi(): void {
  window.open(KOFI_URL, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <button
    type="button"
    class="btn btn-kofi"
    :class="size === 'sm' ? 'btn-sm' : ''"
    :aria-label="`Support me on Ko-fi (se abre en una pestaña nueva)`"
    @click="openKofi"
  >
    <span aria-hidden="true">☕</span>
    Support me on Ko-fi
  </button>
</template>
