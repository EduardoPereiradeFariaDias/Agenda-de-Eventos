<script setup>
import { ref, computed, onMounted } from 'vue'
import api, { mensagemErro } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const auth = useAuthStore()
const ui = useUiStore()
const eventos = ref([])
const categorias = ref([])
const carregando = ref(true)

const hoje = new Date().toISOString().slice(0, 10)
const proximos = computed(() => eventos.value.filter((e) => e.ativo && e.data_evento >= hoje).slice(0, 5))
const formatarData = (d) => new Date(d + 'T00:00:00').toLocaleDateString('pt-BR')

onMounted(async () => {
  try {
    const [e, c] = await Promise.all([api.get('/eventos'), api.get('/categorias')])
    eventos.value = e.data
    categorias.value = c.data
  } catch (err) {
    ui.erro(mensagemErro(err, 'Não foi possível carregar o resumo.'))
  } finally {
    carregando.value = false
  }
})
</script>

<template>
  <v-container>
    <h1 class="text-h5 font-weight-bold mb-1">Olá, {{ auth.usuario?.nome }}</h1>
    <p class="text-medium-emphasis mb-6">Resumo da sua agenda.</p>

    <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-4" />

    <v-row>
      <v-col cols="6" md="3">
        <v-card to="/eventos" class="pa-4">
          <div class="text-h4 text-primary">{{ eventos.length }}</div>
          <div class="text-body-2">eventos cadastrados</div>
        </v-card>
      </v-col>
      <v-col cols="6" md="3">
        <v-card to="/categorias" class="pa-4">
          <div class="text-h4 text-primary">{{ categorias.length }}</div>
          <div class="text-body-2">categorias</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6" title="Próximos eventos ativos">
      <v-list v-if="proximos.length">
        <v-list-item
          v-for="e in proximos"
          :key="e.id"
          :title="e.titulo"
          :subtitle="`${formatarData(e.data_evento)} · ${e.cidade}/${e.uf} · ${e.categoria_nome}`"
        />
      </v-list>
      <v-card-text v-else-if="!carregando">
        Nenhum evento ativo por vir.
        <router-link to="/eventos">Cadastre o primeiro evento.</router-link>
      </v-card-text>
    </v-card>
  </v-container>
</template>
