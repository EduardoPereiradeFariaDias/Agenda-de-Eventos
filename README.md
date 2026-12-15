# Agenda de Eventos

Frameworks Modernos para Desenvolvimentos de Sistemas – Avaliação 2 e 3.

## Integrantes
- Eduardo Pereira de Faria Dias – @EduardoPereiradeFariaDias

## Tema, entidades e funcionalidades
Sistema para organizar eventos (shows, palestras, esportes etc.).

- **Categorias** (entidade secundária): `id`, `nome`, `descricao`.
- **Eventos** (entidade principal): `id`, `titulo` (texto), `descricao` (texto), `data_evento` (data), `capacidade` (número inteiro), `valor_ingresso` (decimal), `cep`, `cidade`, `uf`, `ativo` (booleano) e `categoria_id` (chave estrangeira para categorias).
- Cada evento pertence a uma categoria.
- CRUD completo das duas entidades, com busca de eventos por título, categoria e situação (ativo/inativo).
- API pública externa: **ViaCEP**. Ao informar o CEP do evento, a cidade e a UF são preenchidas automaticamente.
- Stack: Vue 3 + Vite, Vue Router, Pinia, Vuetify, Axios / Node.js + Express, MySQL (`mysql2/promise`), JWT (`jsonwebtoken`) e `bcryptjs`.

## Autenticação
**Opção A (JWT próprio).**

- `POST /auth/login` confere e-mail e senha na tabela `usuarios` (senha com hash bcrypt).
- O token usa o segredo `JWT_SECRET` do `.env` e expira em 1h (`JWT_EXPIRES_IN`).
- Um middleware (`middleware/verifyToken.js`) protege todas as rotas de `/categorias` e `/eventos`.
- **Usuário de teste (fictício):** `teste@exemplo.com` / `123456`. Para criá-lo, rode `npm run seed` na pasta `backend` (também cria 3 categorias). Também é possível criar uma conta na aba "Criar conta" da tela de login (`POST /auth/register`).

## Como executar
Requisitos: Node.js 18+ e MySQL 8 (ou MariaDB).

1. Banco: `mysql -u USUARIO -p < backend/schema.sql`
2. Back-end: `cd backend && cp .env.example .env && npm install && npm run dev`
   - Edite o `.env` (usuário e senha do MySQL, `JWT_SECRET`).
   - Opcional: `npm run seed` para criar o usuário de teste e categorias.
3. Front-end: `cd frontend && cp .env.example .env && npm install && npm run dev`
   - Acesse http://localhost:5173 (a API roda em http://localhost:3000).

## Rotas da API
Todas as rotas de `/categorias` e `/eventos` exigem o cabeçalho `Authorization: Bearer <token>`. Sem token, ou com token inválido/expirado, a resposta é **401**.

| Método | Caminho | Filtros (query) | Token |
|---|---|---|---|
| POST | /auth/register | — | não |
| POST | /auth/login | — | não |
| GET | /categorias | — | sim |
| GET | /categorias/:id | — | sim |
| POST | /categorias | — | sim |
| PUT | /categorias/:id | — | sim |
| DELETE | /categorias/:id | — | sim |
| GET | /eventos | `titulo`, `categoriaId`, `ativo` (true/false), combináveis | sim |
| GET | /eventos/:id | — | sim |
| POST | /eventos | — | sim |
| PUT | /eventos/:id | — | sim |
| DELETE | /eventos/:id | — | sim |

Exemplo: `GET /eventos?titulo=jazz&categoriaId=1&ativo=true`
