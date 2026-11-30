import type { IncomingMessage, ServerResponse } from 'http';
import {
  extractBearerTokenFromHeader,
  sendJson,
  verifyAdminToken,
} from '../../server/authCore.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const token = extractBearerTokenFromHeader(req.headers.authorization);
  if (!token || !verifyAdminToken(token)) {
    sendJson(res, 401, { error: 'Invalid or expired session token.' });
    return;
  }
  sendJson(res, 200, { valid: true });
}
