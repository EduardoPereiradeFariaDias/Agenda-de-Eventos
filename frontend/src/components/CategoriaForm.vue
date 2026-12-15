<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  categoria: { type: Object, default: null },
  salvando: Boolean,
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const formRef = ref(null)
const form = ref({ nome: '', descricao: '' })

const regras = {
  nome: [
    (v) => !!v?.trim() || 'Informe o nome.',
    (v) => (v?.trim().length >= 2 && v.length <= 80) || 'O nome deve ter de 2 a 80 caracteres.',
  ],
  descricao: [(v) => !v || v.length <= 255 || 'Use até 255 caracteres.'],
}

watch(
  () => props.modelValue,
  (aberto) => {
    if (aberto) {
      form.value = props.categoria
        ? { nome: props.categoria.nome, descricao: props.categoria.descricao || '' }
        : { nome: '', descricao: '' }
      formRef.value?.resetValidation()
    }
  },
)

async function enviar() {
  const { valid } = await formRef.value.validate()
  if (valid) emit('salvar', { ...form.value })
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="480" persistent @update:model-value="emit('update:modelValue', $event)">
    <v-card :title="categoria ? 'Editar categoria' : 'Nova categoria'">
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="enviar">
          <v-text-field v-model="form.nome" label="Nome" :rules="regras.nome" counter="80" />
          <v-textarea v-model="form.descricao" label="Descrição (opcional)" rows="2" :rules="regras.descricao" />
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
