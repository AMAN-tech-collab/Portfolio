import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getEmailDiagnostics,
  handleContactSubmission,
  verifySmtpStartupConnection,
} from './server/contactService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveAllowedOrigin(req: express.Request): string | null {
  const origin = req.headers.origin;
  if (!origin) return null;

  const host = req.headers.host;
  try {
    const parsed = new URL(origin);
    if (host && parsed.host === host) {
      return origin;
    }
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname.endsWith('.vercel.app') ||
      parsed.hostname.endsWith('.onrender.com') ||
      parsed.hostname.endsWith('.run.app')
    ) {
      return origin;
    }
    const configuredOrigins = [
      process.env.FRONTEND_URL,
      process.env.APP_URL,
      ...(process.env.ALLOWED_ORIGINS?.split(',') ?? []),
    ]
      .map((item) => item?.trim().replace(/\/+$/, ''))
      .filter((item): item is string => Boolean(item));

    if (configuredOrigins.includes(origin.replace(/\/+$/, ''))) {
      return origin;
    }
  } catch {
    return null;
  }

  return null;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Handle CORS & preflight cleanly for Vercel frontend -> Render backend requests
  app.use('/api', (req, res, next) => {
    const allowedOrigin = resolveAllowedOrigin(req);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err instanceof SyntaxError && 'status' in err) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_JSON',
          message: 'Invalid JSON payload.',
        });
        return;
      }
      next(err);
    }
  );

  app.get('/api/health', (_req, res) => {
    const diag = getEmailDiagnostics();
    res.status(200).json({
      ok: true,
      emailConfigured: diag.configured,
      provider: diag.provider,
      smtpHost: diag.smtpHost,
      smtpPort: diag.smtpPort,
    });
  });

  app.post('/api/contact', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      typeof forwarded === 'string'
        ? forwarded.split(',')[0].trim()
        : req.ip || req.socket.remoteAddress || 'unknown';

    const result = await handleContactSubmission(req.body, clientIp);

    if (result.retryAfterSeconds) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
    }

    res.status(result.status).json({
      ok: result.ok,
      code: result.code,
      message: result.message,
      ...(result.fieldErrors ? { fieldErrors: result.fieldErrors } : {}),
    });
  });

  // Never let unknown /api/* routes fall through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({
      ok: false,
      code: 'NOT_FOUND',
      message: 'API endpoint not found.',
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    if (fs.existsSync(distIndex)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api\/).*/, (_req, res) => {
        res.sendFile(distIndex);
      });
    } else {
      // Standalone API mode (e.g., Render backend with separate Vercel frontend)
      app.get('/', (_req, res) => {
        res.status(200).json({
          ok: true,
          service: 'aman-portfolio-contact-api',
          endpoints: {
            health: 'GET /api/health',
            contact: 'POST /api/contact',
          },
        });
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
    void verifySmtpStartupConnection();
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
