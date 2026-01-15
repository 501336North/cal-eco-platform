const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Extract token from Authorization header
 * Supports both "Bearer <token>" and raw token formats
 */
function extractToken(authHeader) {
  if (!authHeader) return null;
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return authHeader;
}

function ensureWebToken(req, res, next) {
  const token = extractToken(req.headers['authorization']);

  if (!token) {
    return res.status(401).json({ success: false, msg: 'Authentication required' });
  }

  jwt.verify(token, config.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, msg: 'Invalid or expired token' });
    }
    req.user = decoded;
    req.user_id = decoded.id;
    req.email = decoded.email;
    req.address = decoded.address;
    return next();
  });
}

function ensureWebTokenForAdmin(req, res, next) {
  const token = extractToken(req.headers['authorization']);

  if (!token) {
    return res.status(401).json({ success: false, msg: 'Authentication required' });
  }

  jwt.verify(token, config.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, msg: 'Invalid or expired token' });
    }
    if (decoded.role !== 'cpadmin') {
      return res.status(403).json({ success: false, msg: 'Admin access required' });
    }
    req.user = decoded;
    return next();
  });
}

module.exports = { ensureWebToken, ensureWebTokenForAdmin };


