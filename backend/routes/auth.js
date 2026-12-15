const { Router } = require('express');
const { login, cadastrar } = require('../controllers/authController');

const router = Router();
router.post('/login', login);
router.post('/register', cadastrar);

module.exports = router;
