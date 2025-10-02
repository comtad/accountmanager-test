import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    showDebugInfo: false
  }),
  actions: {
    toggleDebugInfo() {
      this.showDebugInfo = !this.showDebugInfo
    }
  },
  persist: true
})
