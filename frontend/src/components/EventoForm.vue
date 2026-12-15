<script setup>
import { ref, watch } from 'vue'
import { consultarCep } from '../services/viacep'

const props = defineProps({
  modelValue: Boolean,
  evento: { type: Object, default: null },
  categorias: { type: Array, default: () => [] },
  salvando: Boolean,
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const vazio = () => ({
  titulo: '',
  descricao: '',
  data_evento: '',
  capacidade: null,
  valor_ingresso: 0,
  cep: '',
  cidade: '',
  uf: '',
  ativo: true,
  categoria_id: null,
})

const formRef = ref(null)
const form = ref(vazio())
const buscandoCep = ref(false)
const erroCep = ref('')

const regras = {
  titulo: [
    (v) => !!v?.trim() || 'Informe o título.',
    (v) => (v.trim().length >= 3 && v.length <= 120) || 'O título deve ter de 3 a 120 caracteres.',
  ],
  data: [(v) => !!v || 'Informe a data do evento.'],
  capacidade: [
    (v) => (v !== null && v !== '') || 'Informe a capacidade.',
    (v) => (Number.isInteger(Number(v)) && Number(v) >= 1) || 'Use um número inteiro maior que zero.',
  ],
  valor: [
    (v) => (v !== null && v !== '') || 'Informe o valor (0 para gratuito).',
    (v) => Number(v) >= 0 || 'O valor não pode ser negativo.',
  ],
  cep: [(v) => /^\d{5}-?\d{3}$/.test(v || '') || 'CEP inválido. Ex.: 78550-000'],
  cidade: [(v) => !!v?.trim() || 'Informe a cidade.'],
  uf: [(v) => /^[A-Za-z]{2}$/.test(v || '') || 'UF com 2 letras.'],
  categoria: [(v) => !!v || 'Selecione uma categoria.'],
}

watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    erroCep.value = ''
    form.value = props.evento
      ? {
          ...vazio(),
          ...props.evento,
          descricao: props.evento.descricao || '',
          cep: props.evento.cep.replace(/^(\d{5})(\d{3})$/, '$1-$2'),
        }
      : vazio()
    formRef.value?.resetValidation()
  },
)

// ViaCEP: preenche cidade e UF
async function buscarCep() {
  erroCep.value = ''
  if (!/^\d{5}-?\d{3}$/.test(form.value.cep || '')) return
  buscandoCep.value = true
  try {
    const r = await consultarCep(form.value.cep)
    form.value.cidade = r.cidade
    form.value.uf = r.uf
  } catch (e) {
    erroCep.value = e.message
  } finally {
    buscandoCep.value = false
  }
}

async function enviar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  emit('salvar', {
    titulo: form.value.titulo.trim(),
    descricao: form.value.descricao?.trim() || null,
    data_evento: form.value.data_evento,
    capacidade: Number(form.value.capacidade),
    valor_ingresso: Number(form.value.valor_ingresso),
    cep: form.value.cep.replace(/\D/g, ''),
    cidade: form.value.cidade.trim(),
    uf: form.value.uf.toUpperCase(),
    ativo: form.value.ativo,
    categoria_id: form.value.categoria_id,
  })
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="720" persistent scrollable @update:model-value="emit('update:modelValue', $event)">
    <v-card :title="evento ? 'Editar evento' : 'Novo evento'">
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="enviar">
          <v-row dense>
            <v-col cols="12" md="8">
              <v-text-field v-model="form.titulo" label="Título" :rules="regras.titulo" counter="120" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model="form.data_evento" type="date" label="Data" :rules="regras.data" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.descricao" label="Descrição (opcional)" rows="2" auto-grow />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.categoria_id"
                :items="categorias"
                item-title="nome"
                item-value="id"
                label="Categoria"
                :rules="regras.categoria"
                no-data-text="Cadastre uma categoria primeiro"
              />
            </v-col>
            <v-col cols="6" md="3">
              <v-text-field v-model="form.capacidade" type="number" min="1" label="Capacidade" :rules="regras.capacidade" />
            </v-col>
            <v-col cols="6" md="3">
              <v-text-field v-model="form.valor_ingresso" type="number" min="0" step="0.01" prefix="R$" label="Ingresso" :rules="regras.valor" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="form.cep"
                label="CEP"
                placeholder="00000-000"
                maxlength="9"
                :rules="regras.cep"
                :loading="buscandoCep"
                :error-messages="erroCep"
                hint="A cidade e a UF são preenchidas pelo ViaCEP"
                @blur="buscarCep"
              />
            </v-col>
            <v-col cols="8" md="5">
              <v-text-field v-model="form.cidade" label="Cidade" :rules="regras.cidade" />
            </v-col>
            <v-col cols="4" md="3">
              <v-text-field v-model="form.uf" label="UF" maxlength="2" :rules="regras.uf" />
            </v-col>
            <v-col cols="12">
              <v-switch v-model="form.ativo" color="primary" label="Evento ativo (aberto ao público)" hide-details />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" :disabled="salvando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :loading="salvando" @click="enviar">Salvar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
