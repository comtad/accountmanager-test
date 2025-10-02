<template>
  <v-card class="mt-6" variant="outlined">
    <v-card-title class="d-flex justify-space-between align-center">
      <span class="text-h6">Debug</span>
      <v-btn
          @click="uiStore.toggleDebugInfo"
          :color="uiStore.showDebugInfo ? 'primary' : 'default'"
          variant="outlined"
          size="small"
      >
        {{ uiStore.showDebugInfo ? 'Скрыть' : 'Показать' }} Debug
      </v-btn>
    </v-card-title>

    <v-card-text v-if="uiStore.showDebugInfo">
      <div class="mb-4">
        <h4>Store (localStorage):</h4>
        <pre class="debug-json">{{ JSON.stringify(accountsStore.accounts, null, 2) }}</pre>
      </div>
      <div class="mb-4">
        <h4>Memory (компонент — отображаемые записи):</h4>
        <pre class="debug-json">{{ JSON.stringify(displayedAccounts, null, 2) }}</pre>
      </div>
      <div class="mb-4">
        <h4>Form Values (черновики):</h4>
        <pre class="debug-json">{{ JSON.stringify(formValues, null, 2) }}</pre>
      </div>
      <div class="mb-4">
        <h4>🔍 Валидация:</h4>
        <div v-for="(acc, idx) in displayedAccounts" :key="acc.id" class="mb-2">
          <div class="validation-item">
            <strong>Аккаунт {{ idx + 1 }} ({{ acc.id }}):</strong>
            <div v-if="getAccountErrors(formValues[acc.id]).length === 0" class="text-green">
              ✅ Валиден
            </div>
            <div v-else class="text-red">
              ❌ Ошибки: {{ getAccountErrors(formValues[acc.id]).join(', ') }}
            </div>
          </div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Account } from '@/types/account'
import { useAccountsStore } from '@/stores/accounts'
import { useUIStore } from '@/stores/ui'

interface Props {
  displayedAccounts: Account[]
  formValues: Record<string, Account>
  getAccountErrors: (acc: Account | undefined) => string[]
}

defineProps<Props>()

const accountsStore = useAccountsStore()
const uiStore = useUIStore()
</script>

<style scoped>
.validation-item {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  margin-bottom: 4px;
}

.text-green {
  color: #4caf50;
  font-weight: bold;
}

.text-red {
  color: #f44336;
  font-weight: bold;
}

.debug-json {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 12px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
  max-height: 300px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
