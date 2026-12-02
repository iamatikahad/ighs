import 'express-async-errors';
import express from 'express';
import http from 'http';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { config } from './config';
import { initPool, closePool } from './database/oracle';
import { publicRouter } from './modules/public.routes';
import { adminRouter } from './modules/admin.routes';
import { uploadRouter, publicUpload } from './modules/upload.routes';
import { studentRouter } from './modules/student.routes';
import { execute } from './database/oracle';
import { initSocket, emitAdmin } from './socket';

async function main() {
  await initPool();

  const app = express();
  const server = http.createServer(app);
  initSocket(server);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: (config as any).corsOrigins || (config as any).corsOrigin, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Rate limits
  app.use('/api/', rateLimit({ windowMs: 60_000, max: 300 }));
  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, max: 10 });
  app.use(['/api/auth/login', '/api/admin/auth/login', '/api/student/login'], loginLimiter);
  app.use('/api/public/admission', rateLimit({ windowMs: 60_000, max: 10 }));

  // Static uploads
  app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d' }));

  // Public admission file upload fields
  app.post('/api/public/admission/upload', publicUpload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'document', maxCount: 1 },
  ]), (req, res) => {
    const files = req.files as any;
    res.json({
      photoPath: files?.photo?.[0] ? `/uploads/${files.photo[0].filename}` : null,
      documentPath: files?.document?.[0] ? `/uploads/${files.document[0].filename}` : null,
    });
  });

  // API routers
  app.use('/api/public', publicRouter);
  app.use('/api/student', studentRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/upload', uploadRouter);

  // Root info endpoint
  app.get('/', (_req, res) => {
    res.json({ service: 'IGHS Backend', health: '/api/health', docs: '/docs/API.md' });
  });

  // Health check
  app.get('/api/health', async (_req, res) => {
    try {
      await execute('SELECT 1 FROM DUAL');
      res.json({ status: 'ok', db: 'connected' });
    } catch (e: any) {
      res.status(503).json({ status: 'error', db: 'disconnected', message: e.message });
    }
  });

  // Error handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
  });

  // Prevent a failed Oracle connect from crashing the process; report via /api/health
  process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e));
  process.on('uncaughtException', (e) => console.error('Uncaught exception:', e));

  server.listen(config.port, () => {
    console.log(`Backend listening on http://localhost:${config.port}`);
  });

  const shutdown = async () => { server.close(); await closePool(); process.exit(0); };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((e) => { console.error('Fatal:', e); process.exit(1); });
