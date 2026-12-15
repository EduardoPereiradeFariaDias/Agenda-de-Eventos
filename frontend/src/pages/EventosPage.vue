<script setup>
import { ref, onMounted } from 'vue'
import api, { mensagemErro } from '../services/api'
import { useUiStore } from '../stores/ui'
import EventoForm from '../components/EventoForm.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const ui = useUiStore()
const itens = ref([])
const categorias = ref([])
const carregando = ref(false)
const salvando = ref(false)
const excluindo = ref(false)

const filtros = ref({ titulo: '', categoriaId: null, ativo: null })
const opcoesAtivo = [
  { title: 'Ativos', value: 'true' },
  { title: 'Inativos', value: 'false' },
]

const formAberto = ref(false)
const editando = ref(null)
const confirmarAberto = ref(false)
const alvo = ref(null)

const cabecalhos = [
  { title: 'Título', key: 'titulo' },
  { title: 'Data', key: 'data_evento' },
  { title: 'Categoria', key: 'categoria_nome' },
  { title: 'Local', key: 'cidade' },
  { title: 'Capacidade', key: 'capacidade', align: 'end' },
  { title: 'Ingresso', key: 'valor_ingresso', align: 'end' },
  { title: 'Situação', key: 'ativo' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' },
]

const formatarData = (d) => new Date(d + 'T00:00:00').toLocaleDateString('pt-BR')
const formatarValor = (v) => (v > 0 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Gratuito')

async function carregarCategorias() {
  try {
    categorias.value = (await api.get('/categorias')).data
  } catch (e) {
    ui.erro(mensagemErro(e, 'Erro ao carregar categorias.'))
  }
}

async function carregar() {
  carregando.value = true
  try {
    const params = {}
    if (filtros.value.titulo) params.titulo = filtros.value.titulo
    if (filtros.value.categoriaId) params.categoriaId = filtros.value.categoriaId
    if (filtros.value.ativo) params.ativo = filtros.value.ativo
    itens.value = (await api.get('/eventos', { params })).data
  } catch (e) {
    ui.erro(mensagemErro(e, 'Erro ao carregar eventos.'))
  } finally {
    carregando.value = false
  }
}

function limpar() {
  filtros.value = { titulo: '', categoriaId: null, ativo: null }
  carregar()
}

function novo() {
  editando.value = null
  formAberto.value = true
}
function editar(item) {
  editando.value = item
  formAberto.value = true
}
function pedirExclusao(item) {
  alvo.value = item
  confirmarAberto.value = true
}

async function salvar(dados) {
  salvando.value = true
  try {
    if (editando.value) {
      await api.put(`/eventos/${editando.value.id}`, dados)
      ui.sucesso('Evento atualizado.')
    } else {
      await api.post('/eventos', dados)
      ui.sucesso('Evento cadastrado.')
    }
    formAberto.value = false
    await carregar()
  } catch (e) {
    ui.erro(mensagemErro(e, 'Erro ao salvar evento.'))
  } finally {
    salvando.value = false
  }
}

async function excluir() {
  excluindo.value = true
  try {
    await api.delete(`/eventos/${alvo.value.id}`)
    ui.sucesso('Evento excluído.')
    confirmarAberto.value = false
    await carregar()
  } catch (e) {
    confirmarAberto.value = false
    ui.erro(mensagemErro(e, 'Erro ao excluir evento.'))
  } finally {
    excluindo.value = false
  }
}

onMounted(() => {
  carregarCategorias()
  carregar()
})
</script>

<template>
  <v-container>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h5 font-weight-bold">Eventos</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="novo">Novo evento</v-btn>
    </div>

    <v-card class="mb-4 pa-4">
      <v-form @submit.prevent="carregar">
        <v-row dense align="center">
          <v-col cols="12" md="4">
            <v-text-field v-model="filtros.titulo" label="Buscar por título" prepend-inner-icon="mdi-magnify" hide-details clearable />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="filtros.categoriaId"
              :items="categorias"
              item-title="nome"
              item-value="id"
              label="Categoria"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-select v-model="filtros.ativo" :items="opcoesAtivo" label="Situação" hide-details clearable />
          </v-col>
          <v-col cols="12" md="3" class="d-flex ga-2">
            <v-btn type="submit" color="primary" :loading="carregando">Filtrar</v-btn>
            <v-btn variant="text" @click="limpar">Limpar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card>

    <v-card>
      <v-data-table
        :headers="cabecalhos"
        :items="itens"
        :loading="carregando"
        items-per-page-text="Linhas por página"
        no-data-text="Nenhum evento encontrado."
        loading-text="Carregando..."
      >
        <template #item.data_evento="{ item }">{{ formatarData(item.data_evento) }}</template>
        <template #item.cidade="{ item }">{{ item.cidade }}/{{ item.uf }}</template>
        <template #item.valor_ingresso="{ item }">{{ formatarValor(item.valor_ingresso) }}</template>
        <template #item.ativo="{ item }">
          <v-chip :color="item.ativo ? 'success' : 'grey'" size="small" variant="tonal">
            {{ item.ativo ? 'Ativo' : 'Inativo' }}
          </v-chip>
        </template>
        <template #item.acoes="{ item }">
          <v-btn icon="mdi-pencil" variant="text" size="small" aria-label="Editar" @click="editar(item)" />
          <v-btn icon="mdi-delete" variant="text" size="small" color="error" aria-label="Excluir" @click="pedirExclusao(item)" />
        </template>
      </v-data-table>
    </v-card>

    <EventoForm v-model="formAberto" :evento="editando" :categorias="categorias" :salvando="salvando" @salvar="salvar" />
    <ConfirmDialog
      v-model="confirmarAberto"
      :mensagem="`Excluir o evento “${alvo?.titulo}”? Esta ação não pode ser desfeita.`"
      :carregando="excluindo"
      @confirmar="excluir"
    />
  </v-container>
</template>
