<script setup lang="ts">
defineProps<{
  text: string
}>()
</script>

<template>
  <span class="has-tooltip">
    <button
      type="button"
      class="tooltip-btn"
      :aria-label="`Ayuda: ${text}`"
      :title="text"
    >
      ?
    </button>
  </span>
</template>
