import type { IncomingMessage, ServerResponse } from 'http';
import { extractBearerTokenFromHeader, revokeToken, sendJson } from '../../server/authCore.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const token = extractBearerTokenFromHeader(req.headers.authorization);
  revokeToken(token);
  sendJson(res, 200, { ok: true });
}
