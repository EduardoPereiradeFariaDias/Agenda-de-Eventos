<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { mensagemErro } from '../services/api'

const auth = useAuthStore()
const ui = useUiStore()
const route = useRoute()
const router = useRouter()

const modo = ref('entrar')
const formRef = ref(null)
const nome = ref('')
const email = ref('')
const senha = ref('')
const verSenha = ref(false)
const carregando = ref(false)
const erro = ref(route.query.expirou ? 'Sua sessão terminou. Entre novamente.' : '')

const cadastro = computed(() => modo.value === 'cadastrar')

const regras = {
  nome: [(v) => (v?.trim().length ?? 0) >= 2 || 'Informe seu nome.'],
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '') || 'Informe um e-mail válido.'],
  senha: [(v) => (v?.length ?? 0) >= 6 || 'A senha deve ter ao menos 6 caracteres.'],
}

async function enviar() {
  erro.value = ''
  const { valid } = await formRef.value.validate()
  if (!valid) return
  carregando.value = true
  try {
    if (cadastro.value) {
      await auth.cadastrar(nome.value, email.value, senha.value)
      ui.sucesso('Conta criada. Você já pode entrar.')
      modo.value = 'entrar'
      return
    }
    await auth.login(email.value, senha.value)
    router.push(route.query.redirect || '/')
  } catch (e) {
    erro.value = mensagemErro(e, 'Não foi possível entrar.')
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <v-container class="fill-height" fluid>
    <v-row justify="center" align="center">
      <v-col cols="12" sm="8" md="5" lg="4">
        <h1 class="text-h4 font-weight-bold text-primary mb-1">Agenda de Eventos</h1>
        <p class="text-medium-emphasis mb-6">Organize eventos por categoria, data e local.</p>

        <v-card class="pa-4" elevation="2">
          <v-tabs v-model="modo" color="primary" grow class="mb-4" @update:model-value="erro = ''">
            <v-tab value="entrar">Entrar</v-tab>
            <v-tab value="cadastrar">Criar conta</v-tab>
          </v-tabs>

          <v-alert v-if="erro" type="error" variant="tonal" class="mb-4" density="comfortable">{{ erro }}</v-alert>

          <v-form ref="formRef" @submit.prevent="enviar">
            <v-text-field v-if="cadastro" v-model="nome" label="Nome" :rules="regras.nome" autocomplete="name" />
            <v-text-field v-model="email" label="E-mail" type="email" :rules="regras.email" autocomplete="email" />
            <v-text-field
              v-model="senha"
              label="Senha"
              :type="verSenha ? 'text' : 'password'"
              :append-inner-icon="verSenha ? 'mdi-eye-off' : 'mdi-eye'"
              :rules="regras.senha"
              :autocomplete="cadastro ? 'new-password' : 'current-password'"
              @click:append-inner="verSenha = !verSenha"
            />
            <v-btn type="submit" color="primary" size="large" block :loading="carregando">
              {{ cadastro ? 'Criar conta' : 'Entrar' }}
            </v-btn>
          </v-form>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
