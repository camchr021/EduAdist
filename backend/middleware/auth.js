// backend/middleware/auth.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'No token' });

    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_TOKEN);
    // decoded debe contener { id, tabla } según tu login
    // Normalizamos a { tipo, id }
    req.user = {
      id: decoded.id,
      tipo: decoded.tabla // "profesores" o "psicologos"
    };
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    return res.status(401).json({ error: 'Token inválido' });
  }
};
