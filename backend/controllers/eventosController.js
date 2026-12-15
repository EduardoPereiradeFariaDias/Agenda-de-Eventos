const db = require('../db/mysql');

const SELECT_BASE = `
  SELECT e.id, e.titulo, e.descricao, e.data_evento, e.capacidade, e.valor_ingresso,
         e.cep, e.cidade, e.uf, e.ativo, e.categoria_id, c.nome AS categoria_nome
    FROM eventos e
    JOIN categorias c ON c.id = e.categoria_id`;

const paraBool = (row) => ({ ...row, ativo: !!row.ativo });

function validar(b) {
  b = b || {};
  if (!b.titulo || typeof b.titulo !== 'string' || b.titulo.trim().length < 3 || b.titulo.length > 120) {
    return 'O título é obrigatório (3 a 120 caracteres).';
  }
  if (b.descricao != null && typeof b.descricao !== 'string') return 'Descrição inválida.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.data_evento || '') || Number.isNaN(Date.parse(b.data_evento))) {
    return 'Data inválida. Use o formato AAAA-MM-DD.';
  }
  if (!Number.isInteger(Number(b.capacidade)) || Number(b.capacidade) < 1) {
    return 'A capacidade deve ser um número inteiro maior que zero.';
  }
  if (b.valor_ingresso === '' || b.valor_ingresso == null || Number.isNaN(Number(b.valor_ingresso)) || Number(b.valor_ingresso) < 0) {
    return 'O valor do ingresso deve ser um número maior ou igual a zero.';
  }
  if (!/^\d{8}$/.test(String(b.cep || ''))) return 'O CEP deve ter 8 dígitos.';
  if (!b.cidade || typeof b.cidade !== 'string' || b.cidade.length > 100) return 'A cidade é obrigatória.';
  if (!/^[A-Za-z]{2}$/.test(b.uf || '')) return 'A UF deve ter 2 letras.';
  if (typeof b.ativo !== 'boolean') return 'O campo "ativo" deve ser verdadeiro ou falso.';
  if (!Number.isInteger(Number(b.categoria_id)) || Number(b.categoria_id) < 1) {
    return 'Selecione uma categoria.';
  }
  return null;
}

const valores = (b) => [
  b.titulo.trim(),
  b.descricao || null,
  b.data_evento,
  Number(b.capacidade),
  Number(b.valor_ingresso),
  b.cep,
  b.cidade.trim(),
  b.uf.toUpperCase(),
  b.ativo ? 1 : 0,
  Number(b.categoria_id),
];

async function listar(req, res) {
  try {
    const { titulo, categoriaId, ativo } = req.query;
    const where = [];
    const params = [];

    if (titulo) {
      where.push('e.titulo LIKE ?');
      params.push(`%${titulo}%`);
    }
    if (categoriaId) {
      where.push('e.categoria_id = ?');
      params.push(Number(categoriaId));
    }
    if (ativo === 'true' || ativo === 'false') {
      where.push('e.ativo = ?');
      params.push(ativo === 'true' ? 1 : 0);
    }

    const sql = `${SELECT_BASE}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY e.data_evento`;
    const [rows] = await db.query(sql, params);
    res.json(rows.map(paraBool));
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao listar eventos.' });
  }
}

async function buscarPorId(req, res) {
  try {
    const [rows] = await db.query(`${SELECT_BASE} WHERE e.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ erro: 'Evento não encontrado.' });
    res.json(paraBool(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar evento.' });
  }
}

async function cadastrar(req, res) {
  try {
    const erro = validar(req.body);
    if (erro) return res.status(400).json({ erro });
    const [r] = await db.query(
      `INSERT INTO eventos (titulo, descricao, data_evento, capacidade, valor_ingresso,
                            cep, cidade, uf, ativo, categoria_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      valores(req.body)
    );
    const [rows] = await db.query(`${SELECT_BASE} WHERE e.id = ?`, [r.insertId]);
    res.status(201).json(paraBool(rows[0]));
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'Categoria inexistente.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao cadastrar evento.' });
  }
}

async function atualizar(req, res) {
  try {
    const erro = validar(req.body);
    if (erro) return res.status(400).json({ erro });
    const [r] = await db.query(
      `UPDATE eventos SET titulo = ?, descricao = ?, data_evento = ?, capacidade = ?,
              valor_ingresso = ?, cep = ?, cidade = ?, uf = ?, ativo = ?, categoria_id = ?
        WHERE id = ?`,
      [...valores(req.body), req.params.id]
    );
    if (r.affectedRows === 0) return res.status(404).json({ erro: 'Evento não encontrado.' });
    const [rows] = await db.query(`${SELECT_BASE} WHERE e.id = ?`, [req.params.id]);
    res.json(paraBool(rows[0]));
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'Categoria inexistente.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao atualizar evento.' });
  }
}

async function excluir(req, res) {
  try {
    const [r] = await db.query('DELETE FROM eventos WHERE id = ?', [req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ erro: 'Evento não encontrado.' });
    res.json({ mensagem: 'Evento excluído.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao excluir evento.' });
  }
}

module.exports = { listar, buscarPorId, cadastrar, atualizar, excluir };
