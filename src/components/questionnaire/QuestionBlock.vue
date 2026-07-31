<script setup lang="ts">
import { computed } from 'vue'
import type { AcceptanceCriterion, AnswerValue, QuestionDefinition, RecordDetail } from '@/models/question'
import OptionCards from './OptionCards.vue'
import RecordDetailsEditor from './RecordDetailsEditor.vue'
import CriteriaEditor from './CriteriaEditor.vue'
import TooltipHint from '@/components/common/TooltipHint.vue'

const props = defineProps<{
  question: QuestionDefinition
  modelValue: AnswerValue
  recordDetails?: RecordDetail[]
  criteria?: AcceptanceCriterion[]
  selectedRecordIds?: AnswerValue
}>()

const emit = defineEmits<{
  'update:modelValue': [value: AnswerValue]
  'update:recordDetails': [value: RecordDetail[]]
  'update:criteria': [value: AcceptanceCriterion[]]
}>()

const textValue = computed(() =>
  typeof props.modelValue === 'string' ? props.modelValue : '',
)
</script>

<template>
  <section class="panel" :aria-labelledby="`q-title-${question.id}`">
    <h3 :id="`q-title-${question.id}`" class="panel-title" style="font-size: 14px">
      {{ question.text }}
      <TooltipHint v-if="question.tooltip" :text="question.tooltip" />
    </h3>
    <p v-if="question.helpText" class="panel-subtitle">{{ question.helpText }}</p>
    <p v-if="question.example" class="field-example">{{ question.example }}</p>

    <OptionCards
      v-if="question.type === 'single' || question.type === 'multi'"
      :options="question.options || []"
      :model-value="(modelValue as string | string[] | null)"
      :multi="question.type === 'multi'"
      :name="question.text"
      @update:model-value="emit('update:modelValue', $event)"
    />

    <div v-else-if="question.type === 'text'" class="field" style="margin-bottom: 0">
      <label class="sr-only" :for="`input-${question.id}`">{{ question.text }}</label>
      <input
        :id="`input-${question.id}`"
        class="field-input"
        type="text"
        :value="textValue"
        :placeholder="question.placeholder"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <button
        v-if="question.allowUnknown"
        type="button"
        class="btn btn-ghost btn-sm"
        style="align-self: flex-start; margin-top: 6px"
        @click="emit('update:modelValue', 'No lo sé / Debo confirmarlo')"
      >
        No lo sé / Debo confirmarlo
      </button>
    </div>

    <div v-else-if="question.type === 'textarea'" class="field" style="margin-bottom: 0">
      <label class="sr-only" :for="`ta-${question.id}`">{{ question.text }}</label>
      <textarea
        :id="`ta-${question.id}`"
        class="field-textarea"
        :value="textValue"
        :placeholder="question.placeholder"
        rows="3"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
      <button
        v-if="question.allowUnknown"
        type="button"
        class="btn btn-ghost btn-sm"
        style="align-self: flex-start; margin-top: 6px"
        @click="emit('update:modelValue', 'No lo sé / Debo confirmarlo')"
      >
        No lo sé / Debo confirmarlo
      </button>
    </div>

    <RecordDetailsEditor
      v-else-if="question.type === 'record_details'"
      :selected-record-ids="(selectedRecordIds as string | string[] | null) ?? null"
      :model-value="recordDetails || []"
      @update:model-value="emit('update:recordDetails', $event)"
    />

    <CriteriaEditor
      v-else-if="question.type === 'criteria'"
      :model-value="criteria || []"
      @update:model-value="emit('update:criteria', $event)"
    />
  </section>
</template>
