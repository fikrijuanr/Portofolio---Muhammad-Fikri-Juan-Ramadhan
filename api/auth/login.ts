import type { IncomingMessage, ServerResponse } from 'http';
import {
  getNodeClientKey,
  loginWithPassword,
  readJsonBody,
  sendJson,
} from '../../server/authCore.ts';

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const body = await readJsonBody(req);
  const result = loginWithPassword(body.password, getNodeClientKey(req));
  sendJson(res, result.status, result.body);
}
