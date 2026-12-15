require('dotenv').config();
const express = require('express');
const cors = require('cors');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET não definido no .env');
  process.exit(1);
}

const authRoutes = require('./routes/auth');
const categoriasRoutes = require('./routes/categorias');
const eventosRoutes = require('./routes/eventos');
const verifyToken = require('./middleware/verifyToken');

const app = express();
app.use(cors());
app.use(express.json());

// Públicas
app.use('/auth', authRoutes);

// Protegidas: todas as rotas das duas entidades exigem token válido
app.use('/categorias', verifyToken, categoriasRoutes);
app.use('/eventos', verifyToken, eventosRoutes);

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// JSON malformado e demais erros não tratados
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

module.exports = app;
