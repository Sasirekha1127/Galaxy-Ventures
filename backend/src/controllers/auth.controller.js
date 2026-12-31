const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { pool } = require('../config/db');
const { revokeToken } = require('../middleware/auth');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const login = asyncHandler(async (req, res, next) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, role, is_active, last_login_at FROM admins WHERE email = ? LIMIT 1',
    [email],
  );

  const admin = rows[0];
  if (!admin) {
    return next(new AppError('Invalid email or password', 401));
  }

  const passwordValid = await bcrypt.compare(password, admin.password_hash);
  if (!passwordValid) {
    return next(new AppError('Invalid email or password', 401));
  }

  if (admin.is_active !== 1) {
    return next(new AppError('Admin account is inactive', 403));
  }

  await pool.query('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);

  const token = jwt.sign(
    { sub: admin.id, email: admin.email, role: admin.role, jti: crypto.randomUUID() },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn },
  );

  return sendSuccess(res, {
    message: 'Login successful',
    data: {
      token,
      expiresIn: env.jwt.expiresIn,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: true,
        lastLoginAt: new Date().toISOString(),
      },
    },
  });
});

const me = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Authenticated admin profile',
    data: req.admin,
  });
});

const logout = asyncHandler(async (req, res) => {
  if (req.authToken) {
    revokeToken(req.authToken, req.authExp);
  }
  return sendSuccess(res, {
    message: 'Logged out successfully',
    data: null,
  });
});

const changePassword = asyncHandler(async (req, res, next) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  const [rows] = await pool.query(
    'SELECT id, password_hash FROM admins WHERE id = ? LIMIT 1',
    [req.admin.id],
  );
  const admin = rows[0];
  if (!admin) {
    return next(new AppError('Admin account not found', 404));
  }

  const matches = await bcrypt.compare(currentPassword, admin.password_hash);
  if (!matches) {
    return next(new AppError('Current password is incorrect', 400));
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [newHash, req.admin.id]);

  return sendSuccess(res, {
    message: 'Password updated successfully',
    data: null,
  });
});

module.exports = {
  login,
  me,
  logout,
  changePassword,
};
