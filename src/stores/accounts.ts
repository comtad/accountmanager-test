import { defineStore } from 'pinia'

export type AccountType = 'LDAP' | 'Локальная'

export interface Account {
    id: string
    labels: string[]
    type: AccountType
    login: string
    password: string | null
}

export const useAccountsStore = defineStore('accounts', {
    state: () => ({
        accounts: [] as Account[],
    }),
    actions: {
        addAccount(accountData: Omit<Account, 'id'>) {
            const newAccount: Account = {
                ...accountData,
                id: Date.now().toString()
            }
            this.accounts.push(newAccount)
            return newAccount
        },
        updateAccount(account: Account) {
            const index = this.accounts.findIndex(acc => acc.id === account.id)
            if (index !== -1) {
                this.accounts[index] = { ...account }
            } else {
                this.accounts.push({ ...account })
            }
        },
        removeAccount(id: string) {
            this.accounts = this.accounts.filter(acc => acc.id !== id)
        },
    },
    persist: true
})
