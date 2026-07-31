<script setup lang="ts">
import type { QuestionOption } from '@/models/question'

const props = defineProps<{
  options: QuestionOption[]
  modelValue: string | string[] | null
  multi?: boolean
  name: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()

function isSelected(id: string): boolean {
  if (props.multi) {
    return Array.isArray(props.modelValue) && props.modelValue.includes(id)
  }
  return props.modelValue === id
}

function toggle(id: string): void {
  if (props.multi) {
    const current = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const unknownId = 'unknown'
    if (id === unknownId) {
      emit('update:modelValue', [unknownId])
      return
    }
    let next = current.filter((x) => x !== unknownId)
    if (next.includes(id)) next = next.filter((x) => x !== id)
    else next.push(id)
    emit('update:modelValue', next)
  } else {
    emit('update:modelValue', id)
  }
}
</script>

<template>
  <div class="option-grid" role="group" :aria-label="name">
    <button
      v-for="opt in options"
      :key="opt.id"
      type="button"
      class="option-card"
      :class="{ 'is-selected': isSelected(opt.id) }"
      :aria-pressed="isSelected(opt.id)"
      @click="toggle(opt.id)"
    >
      <div class="option-card__label">{{ opt.label }}</div>
      <div v-if="opt.description" class="option-card__desc">{{ opt.description }}</div>
    </button>
  </div>
</template>
