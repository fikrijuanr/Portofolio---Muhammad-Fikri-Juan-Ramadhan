import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_ATTEMPTS = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

let claimedPasswordHash: string | null = null;
const revokedTokenIds = new Set<string>();
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getEnvAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || '';
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = sha256Buffer(a);
  const bufB = sha256Buffer(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const storedBuf = Buffer.from(hashHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (storedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(storedBuf, derivedBuf);
}

interface SessionPayload {
  jti: string;
  sub: 'admin';
  iat: number;
  exp: number;
}

function signAdminToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const payload: SessionPayload = {
    jti: crypto.randomUUID(),
    sub: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return { token: `${encodedPayload}.${sig}`, expiresAt: payload.exp };
}

function verifyAdminToken(token: string): SessionPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (
      payload.sub !== 'admin' ||
      typeof payload.exp !== 'number' ||
      typeof payload.jti !== 'string' ||
      payload.exp <= Date.now() ||
      revokedTokenIds.has(payload.jti)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  if (failedAttempts.size > 500) {
    for (const [key, entry] of failedAttempts.entries()) {
      if (entry.resetAt <= now) failedAttempts.delete(key);
    }
  }
  const entry = failedAttempts.get(clientKey);
  if (!entry) return false;
  if (entry.resetAt <= now) {
    failedAttempts.delete(clientKey);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailedAttempt(clientKey: string): void {
  const now = Date.now();
  const existing = failedAttempts.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    failedAttempts.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearFailedAttempts(clientKey: string): void {
  failedAttempts.delete(clientKey);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(__dirname, 'dist');
  const indexPath = path.join(distDir, 'index.html');
  const isDev =
    process.env.VITE_DEV === 'true' ||
    (process.env.NODE_ENV !== 'production' && !fs.existsSync(indexPath));
  const isProduction = !isDev;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/api/auth', express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', environment: isProduction ? 'production' : 'development' });
  });

  app.get('/api/auth/status', (_req, res) => {
    const envPassword = getEnvAdminPassword();
    if (envPassword) {
      res.json({ hasPassword: true, mode: 'env' });
      return;
    }
    if (claimedPasswordHash) {
      res.json({ hasPassword: true, mode: 'claimed' });
      return;
    }
    res.json({ hasPassword: false, mode: 'setup-required' });
  });

  app.post('/api/auth/setup', (req, res) => {
    const envPassword = getEnvAdminPassword();
    if (envPassword || claimedPasswordHash) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }

    const { password } = (req.body || {}) as { password?: unknown };
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    claimedPasswordHash = hashPasswordScrypt(password);
    const session = signAdminToken();
    res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/auth/login', (req, res) => {
    const clientKey = getClientKey(req);
    if (isRateLimited(clientKey)) {
      res
        .status(429)
        .json({ error: 'Too many failed password attempts. Please wait 15 minutes and try again.' });
      return;
    }

    const { password } = (req.body || {}) as { password?: unknown };
    if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
      res.status(400).json({ error: 'Please enter a valid password.' });
      return;
    }

    const envPassword = getEnvAdminPassword();
    if (!envPassword && !claimedPasswordHash) {
      res.status(400).json({ error: 'Admin password has not been set up yet.' });
      return;
    }

    const isValid = envPassword
      ? timingSafeStringEqual(password, envPassword)
      : claimedPasswordHash !== null && verifyPasswordScrypt(password, claimedPasswordHash);

    if (!isValid) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    clearFailedAttempts(clientKey);
    const session = signAdminToken();
    res.json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.get('/api/auth/verify', requireAdminAuth, (_req, res) => {
    res.json({ valid: true });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const payload = verifyAdminToken(token);
      if (payload) {
        if (revokedTokenIds.size > 1000) {
          revokedTokenIds.clear();
        }
        revokedTokenIds.add(payload.jti);
      }
    }
    res.json({ ok: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        maxAge: '1y',
        immutable: true,
        index: false,
      })
    );

    app.get('*', (_req, res) => {
      if (fs.existsSync(indexPath)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Portfolio server listening on http://0.0.0.0:${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
