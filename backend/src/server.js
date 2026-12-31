const env = require('./config/env');
const { pool } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log(`Connected to MySQL database "${env.db.database}" at ${env.db.host}:${env.db.port}`);

    const server = app.listen(env.port, () => {
      console.log(`Galaxy Ventures backend running on http://localhost:${env.port}${env.apiPrefix}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received, shutting down gracefully...`);
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to connect to MySQL:', error.message);
    process.exit(1);
  }
}

startServer();
