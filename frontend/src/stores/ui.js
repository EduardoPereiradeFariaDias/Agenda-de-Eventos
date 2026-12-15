import { defineStore } from 'pinia'

// Mensagens de sucesso/erro exibidas no v-snackbar global (App.vue)
export const useUiStore = defineStore('ui', {
  state: () => ({ aberto: false, texto: '', cor: 'success' }),
  actions: {
    sucesso(texto) {
      this.texto = texto
      this.cor = 'success'
      this.aberto = true
    },
    erro(texto) {
      this.texto = texto
      this.cor = 'error'
      this.aberto = true
    },
  },
})
