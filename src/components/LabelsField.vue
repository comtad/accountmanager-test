<template>
  <v-text-field
      :model-value="displayValue"
      @update:model-value="handleInput"
      @blur="emit('blur')"
      @focus="emit('focus')"
      variant="outlined"
      density="compact"
      :base-color="hasError ? 'red' : undefined"
      placeholder="Введите метки через ;"
      hide-details
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: string[]
  hasError?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string[]): void
  (e: 'blur'): void
  (e: 'focus'): void
}

const props = withDefaults(defineProps<Props>(), {
  hasError: false
})
const emit = defineEmits<Emits>()

const displayValue = computed(() => props.modelValue.join('; '))

const handleInput = (value: string) => {
  const labels = value
      .split(';')
      .map(l => l.trim())
      .filter(Boolean)
  emit('update:modelValue', labels)
}
</script>

<style scoped>

</style>
