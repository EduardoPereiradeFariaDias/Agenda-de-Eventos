import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import router from './router'
import { useAuthStore } from './stores/auth'
import { setUnauthorizedHandler } from './services/api'

const app = createApp(App)
app.use(createPinia())
app.use(vuetify)

// Restaura a sessão (F5) antes de o router decidir qualquer rota.
const auth = useAuthStore()
auth.init()

// 401/403 da API: encerra a sessão e volta ao login.
setUnauthorizedHandler(() => {
  if (auth.autenticado) {
    auth.logout()
    router.push({ path: '/login', query: { expirou: '1' } })
  }
})

app.use(router)
app.mount('#app')
