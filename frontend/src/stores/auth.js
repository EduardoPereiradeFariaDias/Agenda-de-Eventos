import { defineStore } from 'pinia'
import api from '../services/api'

function tokenValido(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return !payload.exp || payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    usuario: null,
    token: null,
  }),
  getters: {
    autenticado: (state) => !!state.token,
  },
  actions: {
    // Chamada em main.js antes do router: mantém a sessão após F5.
    init() {
      const token = localStorage.getItem('token')
      const usuario = localStorage.getItem('usuario')
      if (token && usuario && tokenValido(token)) {
        this.token = token
        this.usuario = JSON.parse(usuario)
      } else {
        this.logout()
      }
    },
    async login(email, senha) {
      const { data } = await api.post('/auth/login', { email, senha })
      this.token = data.token
      this.usuario = data.usuario
      localStorage.setItem('token', data.token)
      localStorage.setItem('usuario', JSON.stringify(data.usuario))
    },
    async cadastrar(nome, email, senha) {
      await api.post('/auth/register', { nome, email, senha })
    },
    logout() {
      this.token = null
      this.usuario = null
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    },
  },
})
