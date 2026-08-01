<script setup lang="ts">
defineProps<{
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <div class="modal-backdrop" role="presentation" @click.self="emit('cancel')">
    <div
      class="modal"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="'confirm-title'"
    >
      <h2 id="confirm-title" class="modal__title">{{ title }}</h2>
      <div class="modal__body">
        <slot>{{ message }}</slot>
      </div>
      <div class="modal__actions">
        <button type="button" class="btn btn-secondary" @click="emit('cancel')">
          {{ cancelLabel || 'Cancelar' }}
        </button>
        <button
          type="button"
          class="btn"
          :class="danger ? 'btn-danger' : 'btn-primary'"
          @click="emit('confirm')"
        >
          {{ confirmLabel || 'Confirmar' }}
        </button>
      </div>
    </div>
  </div>
</template>
