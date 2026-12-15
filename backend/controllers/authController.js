const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/mysql');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function cadastrar(req, res) {
  try {
    const { nome, email, senha } = req.body || {};
    if (!nome || typeof nome !== 'string' || nome.trim().length < 2) {
      return res.status(400).json({ erro: 'Informe o nome (mínimo 2 caracteres).' });
    }
    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ erro: 'Informe um e-mail válido.' });
    }
    if (!senha || typeof senha !== 'string' || senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter ao menos 6 caracteres.' });
    }

    const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existe.length > 0) {
      return res.status(400).json({ erro: 'Já existe um usuário com este e-mail.' });
    }

    const hash = await bcrypt.hash(senha, 10);
    const [r] = await db.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome.trim(), email.toLowerCase(), hash]
    );
    res.status(201).json({ id: r.insertId, nome: nome.trim(), email: email.toLowerCase() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao cadastrar usuário.' });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body || {};
    if (!email || !senha || typeof email !== 'string' || typeof senha !== 'string') {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email.toLowerCase()]);
    const usuario = rows[0];
    const ok = usuario && (await bcrypt.compare(senha, usuario.senha_hash));
    if (!ok) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, nome: usuario.nome },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );
    res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao fazer login.' });
  }
}

module.exports = { login, cadastrar };
