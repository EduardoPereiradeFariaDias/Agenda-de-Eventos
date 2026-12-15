<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const { mdAndUp } = useDisplay()
const gaveta = ref(mdAndUp.value)

const itens = [
  { titulo: 'Início', icone: 'mdi-home-outline', to: '/' },
  { titulo: 'Eventos', icone: 'mdi-calendar-star', to: '/eventos' },
  { titulo: 'Categorias', icone: 'mdi-tag-multiple-outline', to: '/categorias' },
]

function sair() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <v-app-bar color="primary" flat>
    <v-app-bar-nav-icon aria-label="Abrir menu" @click="gaveta = !gaveta" />
    <v-app-bar-title>Agenda de Eventos</v-app-bar-title>
    <span class="d-none d-sm-inline text-body-2 mr-2">{{ auth.usuario?.nome }}</span>
    <v-btn prepend-icon="mdi-logout" variant="text" @click="sair">Sair</v-btn>
  </v-app-bar>

  <v-navigation-drawer v-model="gaveta" :permanent="mdAndUp" :temporary="!mdAndUp">
    <v-list nav>
      <v-list-item
        v-for="item in itens"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icone"
        :title="item.titulo"
        color="primary"
        @click="!mdAndUp && (gaveta = false)"
      />
    </v-list>
  </v-navigation-drawer>
</template>
