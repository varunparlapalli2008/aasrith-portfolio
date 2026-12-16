import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  commitPortfolioToGitHub,
  parseGitHubRepoUrl,
  type PublishableContentLike,
  type StagedAssetCommitEntry,
} from './githubCore.js';

export interface StudioServerEnv {
  GITHUB_TOKEN?: string;
  GITHUB_REPO?: string;
  GITHUB_BRANCH?: string;
  STUDIO_PASSWORD?: string;
}

export interface StudioStatusResponse {
  ok: boolean;
  serverConfigured: boolean;
  repoSlug?: string;
  branch?: string;
  authenticated?: boolean;
  error?: string;
}

type NodeRequestWithBody = IncomingMessage & { body?: unknown };

const DEFAULT_STUDIO_PASSWORD = '12345';

export function resolveServerEnvConfig(env: StudioServerEnv) {
  const token = (env.GITHUB_TOKEN ?? '').trim();
  const repoInput = (env.GITHUB_REPO ?? '').trim();
  const branch = (env.GITHUB_BRANCH ?? '').trim() || 'main';
  const password = (env.STUDIO_PASSWORD ?? '').trim() || DEFAULT_STUDIO_PASSWORD;
  const parsedRepo = parseGitHubRepoUrl(repoInput);
  const serverConfigured = Boolean(token && parsedRepo);

  return {
    token,
    repoInput,
    parsedRepo,
    repoSlug: parsedRepo ? `${parsedRepo.owner}/${parsedRepo.repo}` : undefined,
    branch: parsedRepo?.branchHint || branch,
    password,
    serverConfigured,
  };
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody<T>(req: NodeRequestWithBody): Promise<T> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body) as T;
    }
    return req.body as T;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}

export async function handleStudioStatusRequest(
  req: NodeRequestWithBody,
  res: ServerResponse,
  env: StudioServerEnv
): Promise<void> {
  const cfg = resolveServerEnvConfig(env);

  if (req.method === 'GET') {
    const payload: StudioStatusResponse = {
      ok: true,
      serverConfigured: cfg.serverConfigured,
      repoSlug: cfg.repoSlug,
      branch: cfg.serverConfigured ? cfg.branch : undefined,
    };
    sendJson(res, 200, payload);
    return;
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody<{ password?: string }>(req);
      const provided = (body.password ?? '').trim();
      const authenticated = provided === cfg.password;
      sendJson(res, authenticated ? 200 : 401, {
        ok: authenticated,
        authenticated,
        serverConfigured: cfg.serverConfigured,
        repoSlug: cfg.repoSlug,
        branch: cfg.serverConfigured ? cfg.branch : undefined,
        error: authenticated ? undefined : 'Incorrect Studio password.',
      });
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request JSON.' });
    }
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
}

export async function handleStudioPublishRequest(
  req: NodeRequestWithBody,
  res: ServerResponse,
  env: StudioServerEnv
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  const cfg = resolveServerEnvConfig(env);

  try {
    const body = await readJsonBody<{
      password?: string;
      content?: PublishableContentLike;
      stagedAssets?: Record<string, StagedAssetCommitEntry>;
      commitMessage?: string;
    }>(req);

    if ((body.password ?? '').trim() !== cfg.password) {
      sendJson(res, 401, { ok: false, error: 'Unauthorized: invalid Studio password.' });
      return;
    }

    if (!cfg.serverConfigured || !cfg.parsedRepo) {
      sendJson(res, 503, {
        ok: false,
        error:
          'Server GitHub credentials are not configured. Set GITHUB_TOKEN and GITHUB_REPO in .env / Vercel Environment Variables.',
      });
      return;
    }

    if (!body.content || typeof body.content !== 'object') {
      sendJson(res, 400, { ok: false, error: 'Missing portfolio content payload.' });
      return;
    }

    const result = await commitPortfolioToGitHub({
      config: {
        repoInput: cfg.repoInput,
        branch: cfg.branch,
        token: cfg.token,
      },
      content: body.content,
      stagedAssets: body.stagedAssets ?? {},
      commitMessage: body.commitMessage,
    });

    sendJson(res, 200, {
      ok: true,
      ...result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub publish failed.';
    sendJson(res, 500, { ok: false, error: message });
  }
}
