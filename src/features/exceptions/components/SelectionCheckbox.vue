<script setup lang="ts">
import { ref, watchEffect } from 'vue'

const props = withDefaults(
  defineProps<{
    checked: boolean
    /** 表头全选时展示半选态 */
    indeterminate?: boolean
    disabled?: boolean
    /** 可访问名称；也可由父级透传 aria-label 原生属性 */
    ariaLabel?: string
  }>(),
  { indeterminate: false, disabled: false, ariaLabel: '' },
)

const emit = defineEmits<{ change: [checked: boolean] }>()

const inputRef = ref<HTMLInputElement | null>(null)

watchEffect(() => {
  if (inputRef.value) inputRef.value.indeterminate = props.indeterminate
})

function onChange(event: Event) {
  emit('change', (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <input
    ref="inputRef"
    type="checkbox"
    :checked="checked"
    :disabled="disabled"
    :aria-label="ariaLabel"
    class="h-4 w-4 cursor-pointer rounded border-input accent-primary disabled:cursor-not-allowed disabled:opacity-50"
    @click.stop
    @change="onChange"
  />
</template>
