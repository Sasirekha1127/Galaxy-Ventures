const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const { pool } = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiters');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth.routes');
const publicRoutes = require('./routes/public.routes');
const adminRoutes = require('./routes/admin.routes');
const seoController = require('./controllers/seo.controller');
const { sendSuccess } = require('./utils/apiResponse');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin: (origin, callback) => {
      const isDevLocalhost =
        env.nodeEnv === 'development' &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || '');
      if (!origin || env.corsOrigins.includes(origin) || isDevLocalhost) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static uploads directory
app.use(
  '/uploads',
  express.static(env.upload.rootDir, {
    maxAge: '7d',
    index: false,
    dotfiles: 'deny',
  }),
);

// Crawler root endpoints
app.get('/sitemap.xml', seoController.getSitemapXml);
app.get('/robots.txt', seoController.getRobotsTxt);

// Health check
app.get(`${env.apiPrefix}/health`, async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    return sendSuccess(res, {
      message: 'Galaxy Ventures API is healthy',
      data: {
        service: 'galaxy-ventures-backend',
        environment: env.nodeEnv,
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return next(error);
  }
});

// Prevent browser/proxy caching of dynamic CMS API payloads
app.use(env.apiPrefix, (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Rate limit API traffic
app.use(env.apiPrefix, apiLimiter);

// Versioned API routes
app.use(`${env.apiPrefix}/auth`, authRoutes);
app.use(`${env.apiPrefix}/public`, publicRoutes);
app.use(`${env.apiPrefix}/admin`, adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
