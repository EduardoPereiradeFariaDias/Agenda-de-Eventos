import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/login', name: 'login', component: () => import('../pages/LoginPage.vue'), meta: { publica: true } },
  { path: '/', name: 'inicio', component: () => import('../pages/HomePage.vue') },
  { path: '/eventos', name: 'eventos', component: () => import('../pages/EventosPage.vue') },
  { path: '/categorias', name: 'categorias', component: () => import('../pages/CategoriasPage.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.publica && !auth.autenticado) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.autenticado) return { path: '/' }
})

export default router
