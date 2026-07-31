<script setup lang="ts">
import { computed } from 'vue'
import type { RecordDetail } from '@/models/question'
import { getOptionLabel, normalizeToArray } from '@/utils/answers'

const props = defineProps<{
  selectedRecordIds: string | string[] | null
  modelValue: RecordDetail[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: RecordDetail[]]
}>()

const types = computed(() =>
  normalizeToArray(props.selectedRecordIds).filter((id) => id !== 'unknown'),
)

function detailFor(typeId: string): RecordDetail {
  return (
    props.modelValue.find((d) => d.recordTypeId === typeId) ?? {
      recordTypeId: typeId,
      recordName: getOptionLabel('records_types', typeId).replace(/\.$/, ''),
      exampleIdOrUrl: '',
      infoRead: '',
      infoWritten: '',
    }
  )
}

function update(typeId: string, patch: Partial<RecordDetail>): void {
  const existing = props.modelValue.filter((d) => types.value.includes(d.recordTypeId))
  const map = new Map(existing.map((d) => [d.recordTypeId, { ...d }]))
  const current = map.get(typeId) ?? detailFor(typeId)
  map.set(typeId, { ...current, ...patch, recordTypeId: typeId })
  emit(
    'update:modelValue',
    types.value.map((id) => map.get(id) ?? detailFor(id)),
  )
}
</script>

<template>
  <div v-if="types.length === 0" class="muted">
    Selecciona al menos un tipo de registro para agregar detalles.
  </div>
  <div v-else class="stack">
    <div v-for="typeId in types" :key="typeId" class="record-card">
      <div class="record-card__title">
        {{ getOptionLabel('records_types', typeId) }}
      </div>
      <div class="field">
        <label class="field-label" :for="`rec-name-${typeId}`">Nombre del registro</label>
        <input
          :id="`rec-name-${typeId}`"
          class="field-input"
          type="text"
          :value="detailFor(typeId).recordName"
          placeholder="Ej.: Orden de compra personalizada"
          @input="update(typeId, { recordName: ($event.target as HTMLInputElement).value })"
        />
      </div>
      <div class="field">
        <label class="field-label" :for="`rec-id-${typeId}`">
          ID interno o URL de ejemplo (opcional)
        </label>
        <input
          :id="`rec-id-${typeId}`"
          class="field-input"
          type="text"
          :value="detailFor(typeId).exampleIdOrUrl"
          placeholder="Ej.: customrecord_po o un enlace de ejemplo"
          @input="update(typeId, { exampleIdOrUrl: ($event.target as HTMLInputElement).value })"
        />
      </div>
      <div class="field">
        <label class="field-label" :for="`rec-read-${typeId}`">¿Qué información se lee?</label>
        <textarea
          :id="`rec-read-${typeId}`"
          class="field-textarea"
          rows="2"
          :value="detailFor(typeId).infoRead"
          placeholder="Ej.: Número de orden, proveedor, monto total"
          @input="update(typeId, { infoRead: ($event.target as HTMLTextAreaElement).value })"
        />
      </div>
      <div class="field">
        <label class="field-label" :for="`rec-write-${typeId}`">
          ¿Qué información se crea o modifica?
        </label>
        <textarea
          :id="`rec-write-${typeId}`"
          class="field-textarea"
          rows="2"
          :value="detailFor(typeId).infoWritten"
          placeholder="Ej.: Se actualiza el estado y la fecha de envío"
          @input="update(typeId, { infoWritten: ($event.target as HTMLTextAreaElement).value })"
        />
      </div>
    </div>
  </div>
</template>
