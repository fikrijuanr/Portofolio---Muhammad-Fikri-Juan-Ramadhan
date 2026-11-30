import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';

const FALLBACK_RANDOM_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_ATTEMPTS = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_JSON_BODY_BYTES = 16 * 1024;

let claimedPasswordHash: string | null = null;
const revokedTokenIds = new Set<string>();
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export type AuthStatusMode = 'env' | 'claimed' | 'setup-required' | 'vercel-env-required';

export interface AuthStatusResult {
  hasPassword: boolean;
  mode: AuthStatusMode;
}

export interface SessionPayload {
  jti: string;
  sub: 'admin';
  iat: number;
  exp: number;
}

export function getEnvAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || '';
}

function getSigningSecret(): string {
  const explicitSecret = process.env.SESSION_SECRET?.trim();
  if (explicitSecret) return explicitSecret;

  // Derive a deterministic signing key from ADMIN_PASSWORD so stateless serverless
  // instances (e.g. Vercel Functions) verify each other's tokens consistently.
  const envPassword = getEnvAdminPassword();
  if (envPassword) {
    return crypto
      .createHmac('sha256', 'portfolio-session-signing-key-v1')
      .update(envPassword, 'utf8')
      .digest('hex');
  }

  return FALLBACK_RANDOM_SECRET;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = sha256Buffer(a);
  const bufB = sha256Buffer(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const storedBuf = Buffer.from(hashHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (storedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(storedBuf, derivedBuf);
}

export function signAdminToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const payload: SessionPayload = {
    jti: crypto.randomUUID(),
    sub: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');
  return { token: `${encodedPayload}.${sig}`, expiresAt: payload.exp };
}

export function verifyAdminToken(token: string): SessionPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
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

export function extractBearerTokenFromHeader(header: string | undefined): string | null {
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

export function getAuthStatus(): AuthStatusResult {
  const envPassword = getEnvAdminPassword();
  if (envPassword) {
    return { hasPassword: true, mode: 'env' };
  }
  if (claimedPasswordHash) {
    return { hasPassword: true, mode: 'claimed' };
  }
  if (process.env.VERCEL) {
    return { hasPassword: false, mode: 'vercel-env-required' };
  }
  return { hasPassword: false, mode: 'setup-required' };
}

export function setupFirstRunPassword(
  password: unknown
): { status: number; body: Record<string, unknown> } {
  const envPassword = getEnvAdminPassword();
  if (process.env.VERCEL && !envPassword) {
    return {
      status: 403,
      body: {
        error:
          'On Vercel, please configure ADMIN_PASSWORD in Project Settings -> Environment Variables and redeploy.',
      },
    };
  }

  if (envPassword || claimedPasswordHash) {
    return { status: 403, body: { error: 'Admin password is already configured.' } };
  }

  if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
    return { status: 400, body: { error: 'Password must be between 6 and 128 characters.' } };
  }

  claimedPasswordHash = hashPasswordScrypt(password);
  const session = signAdminToken();
  return { status: 201, body: { token: session.token, expiresAt: session.expiresAt } };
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

export function loginWithPassword(
  password: unknown,
  clientKey: string
): { status: number; body: Record<string, unknown> } {
  if (isRateLimited(clientKey)) {
    return {
      status: 429,
      body: {
        error: 'Too many failed password attempts. Please wait 15 minutes and try again.',
      },
    };
  }

  if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return { status: 400, body: { error: 'Please enter a valid password.' } };
  }

  const envPassword = getEnvAdminPassword();
  if (!envPassword && !claimedPasswordHash) {
    return {
      status: 400,
      body: {
        error: process.env.VERCEL
          ? 'ADMIN_PASSWORD is not configured in Vercel Environment Variables.'
          : 'Admin password has not been set up yet.',
      },
    };
  }

  const isValid = envPassword
    ? timingSafeStringEqual(password, envPassword)
    : claimedPasswordHash !== null && verifyPasswordScrypt(password, claimedPasswordHash);

  if (!isValid) {
    recordFailedAttempt(clientKey);
    return { status: 401, body: { error: 'Incorrect password.' } };
  }

  clearFailedAttempts(clientKey);
  const session = signAdminToken();
  return { status: 200, body: { token: session.token, expiresAt: session.expiresAt } };
}

export function revokeToken(token: string | null): void {
  if (!token) return;
  const payload = verifyAdminToken(token);
  if (payload) {
    if (revokedTokenIds.size > 1000) {
      revokedTokenIds.clear();
    }
    revokedTokenIds.add(payload.jti);
  }
}

export function getNodeClientKey(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as unknown;
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        aborted = true;
        resolve({});
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted || chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw) as unknown;
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });

    req.on('error', () => resolve({}));
  });
}

export function sendJson(
  res: ServerResponse,
  status: number,
  payload: Record<string, unknown>
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(JSON.stringify(payload));
}
