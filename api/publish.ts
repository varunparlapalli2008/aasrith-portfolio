import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleStudioPublishRequest } from './_lib/studioServer';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handleStudioPublishRequest(req, res, process.env);
}
