const { Router } = require('express');
const c = require('../controllers/categoriasController');

const router = Router();
router.get('/', c.listar);
router.get('/:id', c.buscarPorId);
router.post('/', c.cadastrar);
router.put('/:id', c.atualizar);
router.delete('/:id', c.excluir);

module.exports = router;
