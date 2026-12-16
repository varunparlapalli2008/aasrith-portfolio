import type { PortfolioContent } from '../data/portfolioData';

export interface GitHubPublishConfig {
  repoInput: string;
  branch: string;
  token: string;
}

export interface ParsedGitHubRepo {
  owner: string;
  repo: string;
  branchHint?: string;
}

export interface StagedAsset {
  publicUrl: string;
  repoPath: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  base64: string;
  sizeBytes: number;
}

export interface GitHubConnectionResult {
  ok: boolean;
  fullName?: string;
  defaultBranch?: string;
  resolvedBranch?: string;
  canPush?: boolean;
  error?: string;
}

export interface GitHubPublishResult {
  commitSha: string;
  commitUrl: string;
  branch: string;
  uploadedFiles: string[];
  nextContent: PortfolioContent;
}

const GITHUB_API_BASE = 'https://api.github.com';
const CONTENT_REPO_PATH = 'src/data/portfolioContent.json';

export function parseGitHubRepoUrl(input: string): ParsedGitHubRepo | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Accept owner/repo directly
  const shortMatch = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/.exec(trimmed);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  // Accept full GitHub URL (with optional .git or /tree/<branch>)
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    if (!/(^|\.)github\.com$/i.test(url.hostname)) return null;

    const parts = url.pathname.replace(/^\/+|\/+$/g, '').split('/');
    if (parts.length < 2) return null;

    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    if (!owner || !repo) return null;

    let branchHint: string | undefined;
    if (parts[2] === 'tree' && parts[3]) {
      branchHint = decodeURIComponent(parts.slice(3).join('/'));
    }

    return { owner, repo, branchHint };
  } catch {
    return null;
  }
}

export function sanitizeUploadFilename(filename: string): string {
  const trimmed = filename.trim() || 'asset';
  const lastDot = trimmed.lastIndexOf('.');
  const rawBase = lastDot > 0 ? trimmed.slice(0, lastDot) : trimmed;
  const rawExt = lastDot > 0 ? trimmed.slice(lastDot + 1) : '';

  const safeBase =
    rawBase
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'file';

  const safeExt = rawExt.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 10);
  return safeExt ? `${safeBase}.${safeExt}` : safeBase;
}

export function findReferencedStagedAssets(
  content: PortfolioContent,
  stagedAssets: Record<string, StagedAsset>
): StagedAsset[] {
  const entries = Object.values(stagedAssets);
  if (entries.length === 0) return [];
  const serialized = JSON.stringify(content);
  return entries.filter((asset) => serialized.includes(asset.publicUrl));
}

function buildGitHubHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

async function githubFetchJson<T>(
  url: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...buildGitHubHeaders(token),
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `GitHub API error (${response.status})`;
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload?.message) {
        message = payload.message;
      }
    } catch {
      // Ignore JSON parse failure on error responses
    }

    if (response.status === 401) {
      throw new Error('GitHub token is invalid or expired (401 Unauthorized).');
    }
    if (response.status === 403) {
      throw new Error(
        `GitHub rejected permission (403): ${message}. Ensure the token has Contents read/write access to this repository.`
      );
    }
    if (response.status === 404) {
      throw new Error(
        `Repository or branch not found (404): ${message}. Check the GitHub repo link, branch name, and token repo scope.`
      );
    }
    throw new Error(`GitHub API error (${response.status}): ${message}`);
  }

  return (await response.json()) as T;
}

export async function testGitHubConnection(
  config: GitHubPublishConfig
): Promise<GitHubConnectionResult> {
  const parsed = parseGitHubRepoUrl(config.repoInput);
  if (!parsed) {
    return {
      ok: false,
      error: 'Enter a valid GitHub repository URL or owner/repo (e.g. https://github.com/user/portfolio).',
    };
  }
  if (!config.token.trim()) {
    return {
      ok: false,
      error: 'Enter a GitHub Personal Access Token (with Contents read/write permission).',
    };
  }

  try {
    const repoData = await githubFetchJson<{
      full_name: string;
      default_branch: string;
      permissions?: { push?: boolean; admin?: boolean };
    }>(`${GITHUB_API_BASE}/repos/${parsed.owner}/${parsed.repo}`, config.token);

    const targetBranch =
      config.branch.trim() || parsed.branchHint || repoData.default_branch || 'main';

    await githubFetchJson<{ name: string }>(
      `${GITHUB_API_BASE}/repos/${parsed.owner}/${parsed.repo}/branches/${encodeURIComponent(
        targetBranch
      )}`,
      config.token
    );

    const canPush = repoData.permissions?.push ?? true;
    return {
      ok: true,
      fullName: repoData.full_name,
      defaultBranch: repoData.default_branch,
      resolvedBranch: targetBranch,
      canPush,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach GitHub repository.',
    };
  }
}

export async function publishPortfolioToGitHub(params: {
  config: GitHubPublishConfig;
  content: PortfolioContent;
  stagedAssets: Record<string, StagedAsset>;
  commitMessage?: string;
}): Promise<GitHubPublishResult> {
  const { config, content, stagedAssets, commitMessage } = params;
  const parsed = parseGitHubRepoUrl(config.repoInput);
  if (!parsed) {
    throw new Error('Invalid GitHub repository URL or owner/repo slug.');
  }
  const token = config.token.trim();
  if (!token) {
    throw new Error('GitHub token is required to publish directly to Git.');
  }

  const repoApiBase = `${GITHUB_API_BASE}/repos/${parsed.owner}/${parsed.repo}`;

  // 1. Resolve repository & target branch
  const repoInfo = await githubFetchJson<{ default_branch: string }>(repoApiBase, token);
  const branch =
    config.branch.trim() || parsed.branchHint || repoInfo.default_branch || 'main';

  // 2. Get branch HEAD commit & base tree
  const refData = await githubFetchJson<{ object: { sha: string } }>(
    `${repoApiBase}/git/ref/heads/${encodeURIComponent(branch)}`,
    token
  );
  const latestCommitSha = refData.object.sha;

  const commitData = await githubFetchJson<{ tree: { sha: string } }>(
    `${repoApiBase}/git/commits/${latestCommitSha}`,
    token
  );
  const baseTreeSha = commitData.tree.sha;

  // 3. Prepare updated portfolioContent.json metadata
  const nowIso = new Date().toISOString();
  const nextContent: PortfolioContent = {
    ...content,
    meta: {
      updatedAt: nowIso,
      version: (content.meta?.version ?? 0) + 1,
    },
  };

  // 4. Create blobs for any newly uploaded images/PDFs referenced in the published content
  const assetsToCommit = findReferencedStagedAssets(nextContent, stagedAssets);
  const treeEntries: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }> = [];

  for (const asset of assetsToCommit) {
    const blob = await githubFetchJson<{ sha: string }>(`${repoApiBase}/git/blobs`, token, {
      method: 'POST',
      body: JSON.stringify({
        content: asset.base64,
        encoding: 'base64',
      }),
    });
    treeEntries.push({
      path: asset.repoPath,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  // 5. Create blob for src/data/portfolioContent.json
  const jsonText = `${JSON.stringify(nextContent, null, 2)}\n`;
  const jsonBlob = await githubFetchJson<{ sha: string }>(`${repoApiBase}/git/blobs`, token, {
    method: 'POST',
    body: JSON.stringify({
      content: jsonText,
      encoding: 'utf-8',
    }),
  });
  treeEntries.push({
    path: CONTENT_REPO_PATH,
    mode: '100644',
    type: 'blob',
    sha: jsonBlob.sha,
  });

  // 6. Create tree, commit, and fast-forward branch ref in one atomic commit
  const newTree = await githubFetchJson<{ sha: string }>(`${repoApiBase}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries,
    }),
  });

  const message =
    commitMessage?.trim() ||
    `Update portfolio content via Studio (${nowIso.slice(0, 16).replace('T', ' ')} UTC)`;

  const newCommit = await githubFetchJson<{ sha: string }>(`${repoApiBase}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [latestCommitSha],
    }),
  });

  await githubFetchJson(`${repoApiBase}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: newCommit.sha,
      force: false,
    }),
  });

  return {
    commitSha: newCommit.sha,
    commitUrl: `https://github.com/${parsed.owner}/${parsed.repo}/commit/${newCommit.sha}`,
    branch,
    uploadedFiles: treeEntries.map((entry) => entry.path),
    nextContent,
  };
}
