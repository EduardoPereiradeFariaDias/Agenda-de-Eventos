const db = require('../db/mysql');

function validar(body) {
  const { nome, descricao } = body || {};
  if (!nome || typeof nome !== 'string' || nome.trim().length < 2 || nome.length > 80) {
    return 'O nome é obrigatório (2 a 80 caracteres).';
  }
  if (descricao != null && (typeof descricao !== 'string' || descricao.length > 255)) {
    return 'A descrição deve ter até 255 caracteres.';
  }
  return null;
}

async function listar(req, res) {
  try {
    const [rows] = await db.query('SELECT * FROM categorias ORDER BY nome');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao listar categorias.' });
  }
}

async function buscarPorId(req, res) {
  try {
    const [rows] = await db.query('SELECT * FROM categorias WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ erro: 'Categoria não encontrada.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar categoria.' });
  }
}

async function cadastrar(req, res) {
  try {
    const erro = validar(req.body);
    if (erro) return res.status(400).json({ erro });
    const { nome, descricao } = req.body;
    const [r] = await db.query('INSERT INTO categorias (nome, descricao) VALUES (?, ?)', [
      nome.trim(),
      descricao || null,
    ]);
    res.status(201).json({ id: r.insertId, nome: nome.trim(), descricao: descricao || null });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ erro: 'Já existe uma categoria com este nome.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao cadastrar categoria.' });
  }
}

async function atualizar(req, res) {
  try {
    const erro = validar(req.body);
    if (erro) return res.status(400).json({ erro });
    const { nome, descricao } = req.body;
    const [r] = await db.query('UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?', [
      nome.trim(),
      descricao || null,
      req.params.id,
    ]);
    if (r.affectedRows === 0) return res.status(404).json({ erro: 'Categoria não encontrada.' });
    res.json({ id: Number(req.params.id), nome: nome.trim(), descricao: descricao || null });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ erro: 'Já existe uma categoria com este nome.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao atualizar categoria.' });
  }
}

async function excluir(req, res) {
  try {
    const [r] = await db.query('DELETE FROM categorias WHERE id = ?', [req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ erro: 'Categoria não encontrada.' });
    res.json({ mensagem: 'Categoria excluída.' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ erro: 'Não é possível excluir: há eventos nesta categoria.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao excluir categoria.' });
  }
}

module.exports = { listar, buscarPorId, cadastrar, atualizar, excluir };
