const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const VALID_ROLES = new Set(['super_admin', 'admin', 'editor']);
const revokedTokens = new Map();

function pruneRevokedTokens() {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [token, exp] of revokedTokens.entries()) {
    if (exp && exp <= nowSec) {
      revokedTokens.delete(token);
    }
  }
}

function revokeToken(token, exp) {
  pruneRevokedTokens();
  revokedTokens.set(token, exp || Math.floor(Date.now() / 1000) + 7 * 24 * 3600);
}

function isTokenRevoked(token) {
  pruneRevokedTokens();
  return revokedTokens.has(token);
}

const authenticateAdmin = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = authHeader.slice(7).trim();
  if (!token || isTokenRevoked(token)) {
    return next(new AppError('Authentication token is missing or revoked', 401));
  }

  const decoded = jwt.verify(token, env.jwt.secret);
  const adminId = Number(decoded.sub);
  if (!Number.isInteger(adminId) || adminId <= 0) {
    return next(new AppError('Invalid authentication token payload', 401));
  }

  const [rows] = await pool.query(
    'SELECT id, name, email, role, is_active, last_login_at, created_at FROM admins WHERE id = ? LIMIT 1',
    [adminId],
  );

  const admin = rows[0];
  if (!admin) {
    return next(new AppError('Admin account not found', 401));
  }

  if (admin.is_active !== 1) {
    return next(new AppError('Admin account is inactive', 403));
  }

  if (!VALID_ROLES.has(admin.role)) {
    return next(new AppError('Admin role is not permitted', 403));
  }

  req.admin = {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isActive: admin.is_active === 1,
    lastLoginAt: admin.last_login_at,
    createdAt: admin.created_at,
  };
  req.authToken = token;
  req.authExp = decoded.exp;

  return next();
});

function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return next(new AppError('Insufficient permissions for this action', 403));
    }
    return next();
  };
}

module.exports = {
  authenticateAdmin,
  requireRoles,
  revokeToken,
};
