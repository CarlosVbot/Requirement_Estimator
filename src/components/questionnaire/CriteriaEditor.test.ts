import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CriteriaEditor from './CriteriaEditor.vue'
import type { AcceptanceCriterion } from '@/models/question'

describe('CriteriaEditor', () => {
  it('can repeatedly add and remove criteria', async () => {
    const wrapper = mount(CriteriaEditor, {
      props: {
        modelValue: [
          {
            id: 'initial',
            text: 'Criterio inicial',
            source: 'suggested',
            selected: true,
          },
        ] satisfies AcceptanceCriterion[],
        'onUpdate:modelValue': async (value: AcceptanceCriterion[]) => {
          await wrapper.setProps({ modelValue: value })
        },
      },
    })

    const addButton = wrapper.get('button.btn-secondary')
    await addButton.trigger('click')
    await addButton.trigger('click')

    expect(wrapper.findAll('.criteria-item')).toHaveLength(3)
    const ids = wrapper.props('modelValue').map((criterion) => criterion.id)
    expect(new Set(ids).size).toBe(3)

    await wrapper.findAll('.criteria-item button')[1].trigger('click')
    expect(wrapper.findAll('.criteria-item')).toHaveLength(2)

    await addButton.trigger('click')
    expect(wrapper.findAll('.criteria-item')).toHaveLength(3)
  })
})
