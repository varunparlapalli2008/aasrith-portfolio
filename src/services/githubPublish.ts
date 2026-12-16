import {
  commitPortfolioToGitHub,
  findReferencedStagedAssets,
  parseGitHubRepoUrl,
  sanitizeUploadFilename,
  testGitHubConnection,
  type GitHubConnectionResult,
  type GitHubPublishConfig,
  type GitHubPublishResult,
  type StagedAsset,
  type StagedAssetCommitEntry,
} from '../../api/_lib/githubCore';
import type { PortfolioContent } from '../data/portfolioData';

export {
  findReferencedStagedAssets,
  parseGitHubRepoUrl,
  sanitizeUploadFilename,
  testGitHubConnection,
  type GitHubConnectionResult,
  type GitHubPublishConfig,
  type StagedAsset,
};

export type PortfolioGitHubPublishResult = GitHubPublishResult<PortfolioContent>;

export interface ServerStudioStatus {
  checked: boolean;
  serverConfigured: boolean;
  repoSlug?: string;
  branch?: string;
}

export async function publishPortfolioToGitHub(params: {
  config: GitHubPublishConfig;
  content: PortfolioContent;
  stagedAssets: Record<string, StagedAsset>;
  commitMessage?: string;
}): Promise<PortfolioGitHubPublishResult> {
  return commitPortfolioToGitHub<PortfolioContent>(params);
}

export async function fetchServerStudioStatus(): Promise<ServerStudioStatus> {
  try {
    const res = await fetch('/api/studio-status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { checked: true, serverConfigured: false };
    }
    const data = (await res.json()) as {
      ok?: boolean;
      serverConfigured?: boolean;
      repoSlug?: string;
      branch?: string;
    };
    return {
      checked: true,
      serverConfigured: Boolean(data.ok && data.serverConfigured),
      repoSlug: data.repoSlug,
      branch: data.branch,
    };
  } catch {
    return { checked: true, serverConfigured: false };
  }
}

export async function verifyServerStudioPassword(password: string): Promise<{
  handledByServer: boolean;
  ok: boolean;
  serverConfigured: boolean;
  repoSlug?: string;
  branch?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/studio-status', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { handledByServer: false, ok: false, serverConfigured: false };
    }
    const data = (await res.json()) as {
      ok?: boolean;
      authenticated?: boolean;
      serverConfigured?: boolean;
      repoSlug?: string;
      branch?: string;
      error?: unknown;
    };

    // Platform error pages (e.g. a crashed serverless function) also reply with
    // JSON, but never with our `authenticated` flag. Treat those as "no studio
    // API available" so the client-side password check can still unlock Studio.
    if (typeof data.authenticated !== 'boolean') {
      return { handledByServer: false, ok: false, serverConfigured: false };
    }

    return {
      handledByServer: true,
      ok: Boolean(res.ok && data.authenticated),
      serverConfigured: Boolean(data.serverConfigured),
      repoSlug: data.repoSlug,
      branch: data.branch,
      error: typeof data.error === 'string' ? data.error : undefined,
    };
  } catch {
    return { handledByServer: false, ok: false, serverConfigured: false };
  }
}

export async function publishPortfolioViaServer(params: {
  password: string;
  content: PortfolioContent;
  stagedAssets: Record<string, StagedAsset>;
  commitMessage?: string;
}): Promise<PortfolioGitHubPublishResult> {
  const referenced = findReferencedStagedAssets(params.content, params.stagedAssets);
  const minimalAssets: Record<string, StagedAssetCommitEntry> = {};
  for (const asset of referenced) {
    minimalAssets[asset.publicUrl] = {
      publicUrl: asset.publicUrl,
      repoPath: asset.repoPath,
      base64: asset.base64,
    };
  }

  const res = await fetch('/api/publish', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      password: params.password,
      content: params.content,
      stagedAssets: minimalAssets,
      commitMessage: params.commitMessage,
    }),
  });

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      res.status === 413
        ? 'Uploaded files are too large for a single serverless publish (max ~4 MB total). Try smaller images or upload one at a time.'
        : `Server publish endpoint unavailable (${res.status}).`
    );
  }

  const data = (await res.json()) as Partial<PortfolioGitHubPublishResult> & {
    ok?: boolean;
    error?: unknown;
  };

  if (!res.ok || !data.ok || !data.nextContent || !data.commitSha) {
    throw new Error(
      typeof data.error === 'string' && data.error
        ? data.error
        : `Server publish failed (${res.status}).`
    );
  }

  return {
    commitSha: data.commitSha,
    commitUrl: data.commitUrl ?? '',
    branch: data.branch ?? 'main',
    uploadedFiles: data.uploadedFiles ?? [],
    nextContent: data.nextContent,
  };
}
