<script setup lang="ts">
import type { AcceptanceCriterion } from '@/models/question'

const props = defineProps<{
  modelValue: AcceptanceCriterion[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: AcceptanceCriterion[]]
}>()

let customCriterionSequence = 0

function nextCustomCriterionId(): string {
  customCriterionSequence += 1
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `custom_${Date.now()}_${customCriterionSequence}_${randomPart}`
}

function updateItem(id: string, patch: Partial<AcceptanceCriterion>): void {
  emit(
    'update:modelValue',
    props.modelValue.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  )
}

function removeItem(id: string): void {
  emit(
    'update:modelValue',
    props.modelValue.filter((c) => c.id !== id),
  )
}

function addItem(): void {
  emit('update:modelValue', [
    ...props.modelValue,
    { id: nextCustomCriterionId(), text: '', source: 'custom', selected: true },
  ])
}
</script>

<template>
  <div class="stack">
    <div
      v-for="item in modelValue"
      :key="item.id"
      class="criteria-item"
    >
      <input
        :id="`crit-${item.id}`"
        type="checkbox"
        :checked="item.selected"
        :aria-label="`Seleccionar criterio: ${item.text || 'nuevo'}`"
        @change="updateItem(item.id, { selected: ($event.target as HTMLInputElement).checked })"
      />
      <input
        type="text"
        :value="item.text"
        :aria-label="`Texto del criterio ${item.id}`"
        placeholder="Describe el criterio de aceptación…"
        @input="updateItem(item.id, { text: ($event.target as HTMLInputElement).value })"
      />
      <button
        type="button"
        class="btn btn-ghost btn-sm"
        :aria-label="`Eliminar criterio ${item.text || item.id}`"
        @click="removeItem(item.id)"
      >
        Quitar
      </button>
    </div>
    <button type="button" class="btn btn-secondary btn-sm" @click="addItem">
      Agregar criterio
    </button>
  </div>
</template>
