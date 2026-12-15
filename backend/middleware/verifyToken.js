const jwt = require('jsonwebtoken');

// Exige "Authorization: Bearer <token>" com assinatura e validade corretas.
module.exports = function verifyToken(req, res, next) {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ erro: 'Token não informado.' });
  }

  const partes = header.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    return res.status(401).json({ erro: 'Cabeçalho Authorization mal formado.' });
  }

  try {
    req.usuario = jwt.verify(partes[1], process.env.JWT_SECRET);
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expirado.' : 'Token inválido.';
    return res.status(401).json({ erro: msg });
  }
};
