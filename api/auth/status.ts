import type { IncomingMessage, ServerResponse } from 'http';
import { getAuthStatus, sendJson } from '../../server/authCore.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  sendJson(res, 200, getAuthStatus() as unknown as Record<string, unknown>);
}
