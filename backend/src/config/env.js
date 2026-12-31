const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function parseOrigins(raw) {
  if (!raw) return ['http://localhost:5173', 'http://localhost:5174'];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  publicSiteUrl: (process.env.PUBLIC_SITE_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  backendPublicUrl: (process.env.BACKEND_PUBLIC_URL || 'http://localhost:5000').replace(/\/+$/, ''),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'galaxy_ventures',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  upload: {
    maxSizeBytes: Number(process.env.UPLOAD_MAX_SIZE_MB || 5) * 1024 * 1024,
    rootDir: path.resolve(__dirname, '../../uploads'),
  },
};

if (!env.jwt.secret || env.jwt.secret.length < 24) {
  throw new Error('JWT_SECRET must be set in backend/.env and be at least 24 characters long.');
}

module.exports = env;
