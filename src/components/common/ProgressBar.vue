<script setup lang="ts">
defineProps<{
  percent: number
  label?: string
  detail?: string
}>()
</script>

<template>
  <div class="progress-wrap" role="group" :aria-label="label || 'Progreso del cuestionario'">
    <div class="progress-meta">
      <span>{{ label || 'Progreso' }}</span>
      <span>{{ detail || `${percent}%` }}</span>
    </div>
    <div
      class="progress-bar"
      role="progressbar"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="progress-bar__fill" :style="{ width: `${Math.min(100, Math.max(0, percent))}%` }" />
    </div>
  </div>
</template>
