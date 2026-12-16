import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleStudioStatusRequest } from './_lib/studioServer.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handleStudioStatusRequest(req, res, process.env);
}
