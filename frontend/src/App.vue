<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUiStore } from './stores/ui'
import { useAuthStore } from './stores/auth'
import AppMenu from './components/AppMenu.vue'

const route = useRoute()
const ui = useUiStore()
const auth = useAuthStore()
const mostrarLayout = computed(() => auth.autenticado && !route.meta.publica)
</script>

<template>
  <v-app>
    <AppMenu v-if="mostrarLayout" />
    <v-main>
      <router-view />
    </v-main>
    <v-snackbar v-model="ui.aberto" :color="ui.cor" timeout="3500" location="bottom">
      {{ ui.texto }}
      <template #actions>
        <v-btn variant="text" @click="ui.aberto = false">Fechar</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>
