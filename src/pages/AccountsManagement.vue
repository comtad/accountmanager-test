<template>
  <v-container>
    <v-card class="mx-auto" max-width="1200">
      <v-card-title class="d-flex justify-space-between align-center pa-6">
        <h2 class="text-h5">Учетные записи</h2>
        <v-btn
            color="primary"
            @click="addAccount"
            icon="mdi-plus"
            size="large"
            variant="elevated"
        />
      </v-card-title>

      <v-card-text class="pa-6">
        <v-alert type="info" variant="tonal" class="mb-6" density="compact">
          <template v-slot:prepend>
            <v-icon icon="mdi-help-circle-outline"></v-icon>
          </template>
          Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;
        </v-alert>

        <div class="accounts-table">
          <div class="table-header">
            <div class="header-cell labels-header">Метки</div>
            <div class="header-cell type-header">Тип записи</div>
            <div class="header-cell login-header">Логин</div>
            <div class="header-cell password-header">Пароль</div>
            <div class="header-cell actions-header">Действия</div>
          </div>

          <div
              v-for="account in displayedAccounts"
              :key="account.id"
              class="table-row"
          >
            <div :class="account.type === 'LDAP' ? 'ldap-layout' : 'local-layout'">
              <div class="flex-cell labels-cell">
                <LabelsField
                    v-model="formValues[account.id].labels"
                    :has-error="getAccountErrors(formValues[account.id]).includes('labels')"
                    @focus="handleFocus"
                    @blur="() => { handleBlur(); trySave(account.id) }"
                />
              </div>

              <div class="flex-cell type-cell">
                <v-select
                    v-model="formValues[account.id].type"
                    :items="accountTypes"
                    variant="outlined"
                    density="compact"
                    @update:model-value="(val) => onTypeChange(account.id, val)"
                    hide-details
                />
              </div>

              <div class="flex-cell login-cell" v-if="formValues[account.id].type === 'Локальная'">
                <FormField
                    v-model="formValues[account.id].login"
                    placeholder="Введите логин"
                    :has-error="getAccountErrors(formValues[account.id]).includes('login')"
                    @focus="handleFocus"
                    @blur="() => { handleBlur(); trySave(account.id) }"
                />
              </div>

              <div class="flex-cell ldap-login-cell" v-else>
                <FormField
                    v-model="formValues[account.id].login"
                    placeholder="Введите логин LDAP"
                    :has-error="getAccountErrors(formValues[account.id]).includes('login')"
                    @focus="handleFocus"
                    @blur="() => { handleBlur(); trySave(account.id) }"
                />
              </div>

              <div class="flex-cell password-cell" v-if="formValues[account.id].type === 'Локальная'">
                <FormField
                    v-model="formValues[account.id].password"
                    placeholder="Введите пароль"
                    :is-password="true"
                    :has-error="getAccountErrors(formValues[account.id]).includes('password')"
                    @focus="handleFocus"
                    @blur="() => { handleBlur(); trySave(account.id) }"
                />
              </div>

               <div class="flex-cell actions-cell">
                 <div class="actions-wrapper">
                   <v-btn
                       @click="removeAccount(account.id)"
                       icon
                       size="small"
                       color="error"
                       variant="text"
                       title="Удалить"
                   >
                     <v-icon>mdi-delete</v-icon>
                   </v-btn>
                 </div>
               </div>
            </div>
          </div>

          <v-alert v-if="displayedAccounts.length === 0" type="info" variant="tonal" class="mt-6">
            Нет учетных записей. Нажмите "+" чтобы добавить.
          </v-alert>
        </div>

          <DebugPanel
              :displayed-accounts="displayedAccounts"
              :form-values="formValues"
              :get-account-errors="getAccountErrors"
          />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted } from 'vue'
import type { Account, AccountType } from '@/types/account'
import FormField from '@/components/FormField.vue'
import LabelsField from '@/components/LabelsField.vue'
import DebugPanel from '@/components/DebugPanel.vue'
import { useAccountsStore } from '@/stores/accounts'
import { useUIStore } from '@/stores/ui'
import '@/styles/accounts-management.scss'

const accountsStore = useAccountsStore()

const formValues = reactive<Record<string, Account>>({})
 
const isFocused = ref(false)
const handleFocus = () => { isFocused.value = true }
const handleBlur = () => { isFocused.value = false }

const accountTypes: AccountType[] = ['LDAP', 'Локальная']

const cloneAccount = (acc: Account): Account => ({
  id: acc.id,
  labels: Array.isArray(acc.labels) ? [...acc.labels] : [],
  type: acc.type,
  login: acc.login ?? '',
  password: acc.password ?? ''
})

onMounted(() => {
  accountsStore.accounts.forEach(acc => {
    if (!formValues[acc.id]) formValues[acc.id] = cloneAccount(acc)
  })
})

const displayedAccounts = computed(() => {
  const storeIds = accountsStore.accounts.map(a => a.id)
  const draftIds = Object.keys(formValues).filter(id => !storeIds.includes(id))
  const ordered = [...storeIds, ...draftIds]
  return ordered.map(id => {
    if (!formValues[id]) {
      const storeAcc = accountsStore.accounts.find(a => a.id === id)
      formValues[id] = storeAcc ? cloneAccount(storeAcc) : {
        id,
        labels: [],
    type: 'Локальная',
    login: '',
        password: ''
      }
    }
    return formValues[id]
  })
})

const getAccountErrors = (acc: Account | undefined) => {
  const errors: string[] = []
  if (!acc) return errors

  const login = typeof acc.login === 'string' ? acc.login.trim() : ''
  if (!login) errors.push('login')
  else if (login.length > 100) errors.push('login')

  if (acc.type === 'Локальная') {
    const pwd = (acc.password ?? '').toString().trim()
    if (!pwd) errors.push('password')
    else if (pwd.length > 100) errors.push('password')
  }

  if (Array.isArray(acc.labels)) {
    for (const label of acc.labels) {
      if ((label ?? '').length > 50 && !errors.includes('labels')) {
        errors.push('labels'); break
      }
    }
  }

  return errors
}


const trySave = (id: string) => {
  const draft = formValues[id]
  if (!draft) return
  const errors = getAccountErrors(draft)
   if (errors.length > 0) {
     return
   }

  const toStoreBase: Omit<Account, 'id'> = {
    labels: Array.isArray(draft.labels) ? [...draft.labels] : [],
    type: draft.type,
    login: draft.login ?? '',
    password: draft.type === 'LDAP' ? null : (draft.password ?? '')
  }

  const existsInStore = accountsStore.accounts.some(a => a.id === id)
  if (existsInStore) {
    accountsStore.updateAccount({ id, ...toStoreBase })
    formValues[id] = cloneAccount({ id, ...toStoreBase })
  } else {
    try {
      const created = (accountsStore.addAccount as any)(toStoreBase) as Account | undefined
      if (created && created.id) {
        if (created.id !== id) {
          delete formValues[id]
         }
         formValues[created.id] = cloneAccount(created)
      } else {
        const last = accountsStore.accounts[accountsStore.accounts.length - 1]
        if (last) {
          if (last.id !== id) delete formValues[id]
          formValues[last.id] = cloneAccount(last)
        } else {
          const forcedId = Date.now().toString()
          accountsStore.updateAccount({ id: forcedId, ...toStoreBase })
          if (formValues[id]) delete formValues[id]
          formValues[forcedId] = cloneAccount({ id: forcedId, ...toStoreBase })
        }
      }
    } catch (e) {
    }
  }
}


const onTypeChange = (id: string, newType: AccountType) => {
  if (!formValues[id]) {
    formValues[id] = { id, labels: [], type: newType, login: '', password: '' }
    return
  }
  formValues[id].type = newType
  if (newType === 'LDAP') formValues[id].password = ''
  trySave(id)
}

const addAccount = () => {
  const base: Omit<Account, 'id'> = {
    labels: [],
    type: 'Локальная',
    login: '',
    password: ''
  }

  try {
    const created = (accountsStore.addAccount as any)(base) as Account | undefined
    if (created && created.id) {
      formValues[created.id] = cloneAccount(created)
      return
    }
  } catch (e) {
   }
  const newId = Date.now().toString()
  formValues[newId] = {
    id: newId,
    labels: [],
    type: 'Локальная',
    login: '',
    password: ''
  }
}


const removeAccount = (id: string) => {
   try {
     accountsStore.removeAccount(id)
   } catch (e) {
   }
  if (formValues[id]) delete formValues[id]
}

watch(() => accountsStore.accounts.slice(), (newList, oldList) => {
  const newIds = newList.map(a => a.id)
  const oldIds = (oldList || []).map(a => a.id)

  for (const acc of newList) {
    if (!formValues[acc.id]) {
      formValues[acc.id] = cloneAccount(acc)
    } else {
      formValues[acc.id] = cloneAccount(acc)
    }
  }

  for (const id of oldIds) {
    if (!newIds.includes(id) && formValues[id]) {
      delete formValues[id]
    }
  }
}, { deep: true })

</script>
