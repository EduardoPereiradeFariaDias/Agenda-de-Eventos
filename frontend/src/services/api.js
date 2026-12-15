import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
})

let onUnauthorized = () => {}
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

// Envia o token Bearer em toda requisição, se houver sessão.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 401/403 (exceto na própria tela de login) encerra a sessão.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    const ehLogin = error.config?.url?.includes('/auth/login')
    if ((status === 401 || status === 403) && !ehLogin) onUnauthorized()
    return Promise.reject(error)
  },
)

export function mensagemErro(error, padrao = 'Não foi possível concluir a operação.') {
  if (error.response?.data?.erro) return error.response.data.erro
  if (error.code === 'ERR_NETWORK') return 'Sem conexão com a API. Verifique se o servidor está rodando.'
  return padrao
}

export default api
