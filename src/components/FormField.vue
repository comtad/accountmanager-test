<template>
  <v-text-field
      :model-value="modelValue"
      @update:model-value="val => emit('update:modelValue', val)"
      @blur="emit('blur')"
      @focus="emit('focus')"
      :type="isPassword ? (showPassword ? 'text' : 'password') : 'text'"
      variant="outlined"
      density="compact"
      :base-color="hasError ? 'red' : undefined"
      :placeholder="placeholder"
      hide-details
  >
    <template v-if="isPassword" v-slot:append-inner>
      <v-icon
          @click="showPassword = !showPassword"
          :color="showPassword ? 'primary' : 'grey'"
          size="small"
          class="visibility-icon"
      >
        {{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}
      </v-icon>
    </template>
  </v-text-field>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  modelValue: string
  placeholder?: string
  isPassword?: boolean
  hasError?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'blur'): void
  (e: 'focus'): void
}

withDefaults(defineProps<Props>(), {
  isPassword: false,
  hasError: false
})

const emit = defineEmits<Emits>()
const showPassword = ref(false)
</script>

<style scoped>

</style>
Я