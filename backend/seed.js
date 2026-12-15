// Cria um usuário de teste e categorias iniciais. Uso: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db/mysql');

(async () => {
  try {
    const hash = await bcrypt.hash('123456', 10);
    await db.query(
      'INSERT IGNORE INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      ['Usuário de Teste', 'teste@exemplo.com', hash]
    );
    for (const [nome, desc] of [
      ['Show', 'Apresentações musicais'],
      ['Palestra', 'Eventos de conteúdo e networking'],
      ['Esporte', 'Competições e treinos abertos'],
    ]) {
      await db.query('INSERT IGNORE INTO categorias (nome, descricao) VALUES (?, ?)', [nome, desc]);
    }
    console.log('Seed concluído. Login: teste@exemplo.com / 123456');
  } catch (err) {
    console.error('Falha no seed:', err.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
})();
