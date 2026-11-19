const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'storerate_super_secret_jwt_key_2026';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required. Please log in.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired session. Please log in again.' });
    }
    req.user = decoded;
    next();
  });
}

function authorizeRole(roles = []) {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: Access restricted to ${roles.join(', ')} (your role is ${req.user.role}).`
      });
    }

    next();
  };
}

module.exports = {
  authenticateToken,
  authorizeRole,
  JWT_SECRET
};
