<script setup>
import { ref, onMounted } from 'vue'
import api, { mensagemErro } from '../services/api'
import { useUiStore } from '../stores/ui'
import CategoriaForm from '../components/CategoriaForm.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const ui = useUiStore()
const itens = ref([])
const carregando = ref(false)
const salvando = ref(false)
const excluindo = ref(false)

const formAberto = ref(false)
const editando = ref(null)
const confirmarAberto = ref(false)
const alvo = ref(null)

const cabecalhos = [
  { title: 'Nome', key: 'nome' },
  { title: 'Descrição', key: 'descricao' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' },
]

async function carregar() {
  carregando.value = true
  try {
    itens.value = (await api.get('/categorias')).data
  } catch (e) {
    ui.erro(mensagemErro(e, 'Erro ao carregar categorias.'))
  } finally {
    carregando.value = false
  }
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
      await api.put(`/categorias/${editando.value.id}`, dados)
      ui.sucesso('Categoria atualizada.')
    } else {
      await api.post('/categorias', dados)
      ui.sucesso('Categoria cadastrada.')
    }
    formAberto.value = false
    await carregar()
  } catch (e) {
    ui.erro(mensagemErro(e, 'Erro ao salvar categoria.'))
  } finally {
    salvando.value = false
  }
}

async function excluir() {
  excluindo.value = true
  try {
    await api.delete(`/categorias/${alvo.value.id}`)
    ui.sucesso('Categoria excluída.')
    confirmarAberto.value = false
    await carregar()
  } catch (e) {
    confirmarAberto.value = false
    ui.erro(mensagemErro(e, 'Erro ao excluir categoria.'))
  } finally {
    excluindo.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <v-container>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h5 font-weight-bold">Categorias</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="novo">Nova categoria</v-btn>
    </div>

    <v-card>
      <v-data-table
        :headers="cabecalhos"
        :items="itens"
        :loading="carregando"
        items-per-page-text="Linhas por página"
        no-data-text="Nenhuma categoria cadastrada."
        loading-text="Carregando..."
      >
        <template #item.descricao="{ item }">{{ item.descricao || '—' }}</template>
        <template #item.acoes="{ item }">
          <v-btn icon="mdi-pencil" variant="text" size="small" aria-label="Editar" @click="editar(item)" />
          <v-btn icon="mdi-delete" variant="text" size="small" color="error" aria-label="Excluir" @click="pedirExclusao(item)" />
        </template>
      </v-data-table>
    </v-card>

    <CategoriaForm v-model="formAberto" :categoria="editando" :salvando="salvando" @salvar="salvar" />
    <ConfirmDialog
      v-model="confirmarAberto"
      :mensagem="`Excluir a categoria “${alvo?.nome}”? Esta ação não pode ser desfeita.`"
      :carregando="excluindo"
      @confirmar="excluir"
    />
  </v-container>
</template>
