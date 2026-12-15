// API pública externa: ViaCEP
export async function consultarCep(cep) {
  const limpo = String(cep).replace(/\D/g, '')
  if (limpo.length !== 8) throw new Error('CEP deve ter 8 dígitos.')

  let resposta
  try {
    resposta = await fetch(`https://viacep.com.br/ws/${limpo}/json/`)
  } catch {
    throw new Error('Não foi possível consultar o ViaCEP. Preencha a cidade e a UF manualmente.')
  }
  if (!resposta.ok) throw new Error('O ViaCEP não respondeu. Tente novamente.')

  const dados = await resposta.json()
  if (dados.erro) throw new Error('CEP não encontrado.')
  return { cidade: dados.localidade, uf: dados.uf, logradouro: dados.logradouro }
}
