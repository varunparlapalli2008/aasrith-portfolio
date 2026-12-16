import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  DEFAULT_PORTFOLIO_CONTENT,
  clonePortfolioContent,
  normalizePortfolioContent,
} from '../data/portfolioData';
import {
  isStudioRouteLocation,
  resolveInitialLivePayload,
  verifyStudioPassword,
} from '../data/portfolioStore';
import {
  findReferencedStagedAssets,
  parseGitHubRepoUrl,
  sanitizeUploadFilename,
  type StagedAsset,
} from '../services/githubPublish';
import {
  handleStudioPublishRequest,
  handleStudioStatusRequest,
  resolveServerEnvConfig,
} from '../../api/_lib/studioServer';

test('verifyStudioPassword accepts 12345 and rejects incorrect passwords', () => {
  assert.equal(verifyStudioPassword('12345'), true);
  assert.equal(verifyStudioPassword(' 12345 '), true);
  assert.equal(verifyStudioPassword('00000'), false);
  assert.equal(verifyStudioPassword(''), false);
});

test('isStudioRouteLocation detects /studio path and #/studio hash', () => {
  assert.equal(isStudioRouteLocation('/studio'), true);
  assert.equal(isStudioRouteLocation('/studio/'), true);
  assert.equal(isStudioRouteLocation('/portfolio/studio'), true);
  assert.equal(isStudioRouteLocation('/', '#/studio'), true);
  assert.equal(isStudioRouteLocation('/'), false);
  assert.equal(isStudioRouteLocation('/archive'), false);
});

test('resolveInitialLivePayload prefers whichever snapshot has the newer timestamp', () => {
  const bundled = clonePortfolioContent(DEFAULT_PORTFOLIO_CONTENT);
  bundled.meta.updatedAt = '2026-12-16T10:00:00.000Z';

  const newerLocal = clonePortfolioContent(bundled);
  newerLocal.profile.fullName = 'Updated Local Name';
  newerLocal.meta.updatedAt = '2026-12-16T12:00:00.000Z';

  const pickedLocal = resolveInitialLivePayload(bundled, {
    content: newerLocal,
    publishedAt: '2026-12-16T12:00:00.000Z',
    assetOverrides: { '/uploads/test.png': 'data:image/png;base64,abc' },
  });
  assert.equal(pickedLocal.content.profile.fullName, 'Updated Local Name');
  assert.equal(pickedLocal.assetOverrides['/uploads/test.png'], 'data:image/png;base64,abc');

  const olderLocal = clonePortfolioContent(bundled);
  olderLocal.profile.fullName = 'Stale Local Name';
  olderLocal.meta.updatedAt = '2026-12-15T10:00:00.000Z';

  const pickedBundled = resolveInitialLivePayload(bundled, {
    content: olderLocal,
    publishedAt: '2026-12-15T10:00:00.000Z',
  });
  assert.equal(pickedBundled.content.profile.fullName, bundled.profile.fullName);
  assert.deepEqual(pickedBundled.assetOverrides, {});
});

test('normalizePortfolioContent safely fills missing fields from defaults', () => {
  const normalized = normalizePortfolioContent({
    profile: {
      fullName: 'Custom Creator',
    } as typeof DEFAULT_PORTFOLIO_CONTENT.profile,
  });
  assert.equal(normalized.profile.fullName, 'Custom Creator');
  assert.equal(normalized.profile.brandMark, DEFAULT_PORTFOLIO_CONTENT.profile.brandMark);
  assert.equal(normalized.sections.footer.ctaLine1, DEFAULT_PORTFOLIO_CONTENT.sections.footer.ctaLine1);
  assert.equal(normalized.projects.length, DEFAULT_PORTFOLIO_CONTENT.projects.length);
});

test('parseGitHubRepoUrl parses URLs, tree links, and owner/repo slugs', () => {
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/octocat/hello-world'), {
    owner: 'octocat',
    repo: 'hello-world',
    branchHint: undefined,
  });
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/octocat/hello-world.git'), {
    owner: 'octocat',
    repo: 'hello-world',
    branchHint: undefined,
  });
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/octocat/hello-world/tree/dev/main'), {
    owner: 'octocat',
    repo: 'hello-world',
    branchHint: 'dev/main',
  });
  assert.deepEqual(parseGitHubRepoUrl('octocat/hello-world'), {
    owner: 'octocat',
    repo: 'hello-world',
  });
  assert.equal(parseGitHubRepoUrl('https://gitlab.com/octocat/repo'), null);
  assert.equal(parseGitHubRepoUrl('not valid'), null);
});

test('sanitizeUploadFilename normalizes unsafe characters and keeps extension', () => {
  assert.equal(sanitizeUploadFilename('My Resume (Final) 2026.PDF'), 'my-resume-final-2026.pdf');
  assert.equal(sanitizeUploadFilename('Hero Shot!!.png'), 'hero-shot.png');
});

test('findReferencedStagedAssets returns only staged files referenced in content', () => {
  const content = clonePortfolioContent(DEFAULT_PORTFOLIO_CONTENT);
  content.profile.aboutImage = '/uploads/123-portrait.jpg';
  content.profile.resumePdfUrl = '/uploads/123-resume.pdf';

  const makeAsset = (publicUrl: string): StagedAsset => ({
    publicUrl,
    repoPath: `public${publicUrl}`,
    fileName: publicUrl,
    mimeType: 'application/octet-stream',
    dataUrl: 'data:text/plain;base64,AA==',
    base64: 'AA==',
    sizeBytes: 2,
  });

  const staged = {
    '/uploads/123-portrait.jpg': makeAsset('/uploads/123-portrait.jpg'),
    '/uploads/123-resume.pdf': makeAsset('/uploads/123-resume.pdf'),
    '/uploads/999-unused.png': makeAsset('/uploads/999-unused.png'),
  };

  const referenced = findReferencedStagedAssets(content, staged).map((a) => a.publicUrl);
  assert.deepEqual(referenced.sort(), ['/uploads/123-portrait.jpg', '/uploads/123-resume.pdf']);
});

test('resolveServerEnvConfig detects configured GitHub env and protects defaults', () => {
  const unconfigured = resolveServerEnvConfig({});
  assert.equal(unconfigured.serverConfigured, false);
  assert.equal(unconfigured.password, '12345');
  assert.equal(unconfigured.branch, 'main');

  const configured = resolveServerEnvConfig({
    GITHUB_TOKEN: 'ghp_exampletoken123',
    GITHUB_REPO: 'https://github.com/octocat/portfolio/tree/prod',
    STUDIO_PASSWORD: '99999',
  });
  assert.equal(configured.serverConfigured, true);
  assert.equal(configured.repoSlug, 'octocat/portfolio');
  assert.equal(configured.branch, 'prod');
  assert.equal(configured.password, '99999');
});

function createMockReqRes(method: string, bodyObj?: unknown) {
  const raw = bodyObj !== undefined ? JSON.stringify(bodyObj) : '';
  const stream = Readable.from(raw ? [raw] : []);
  const req = Object.assign(stream, { method, headers: {} }) as unknown as IncomingMessage;
  let statusCode = 200;
  let responseBody = '';
  const headers: Record<string, string> = {};
  const res = {
    get statusCode() {
      return statusCode;
    },
    set statusCode(code: number) {
      statusCode = code;
    },
    setHeader(name: string, val: string) {
      headers[name.toLowerCase()] = val;
    },
    end(chunk?: string) {
      if (chunk) responseBody += chunk;
    },
  } as unknown as ServerResponse;
  return {
    req,
    res,
    getStatus: () => statusCode,
    getJson: () => JSON.parse(responseBody) as Record<string, unknown>,
    getRaw: () => responseBody,
  };
}

test('studio-status endpoint never exposes token and validates password', async () => {
  const env = {
    GITHUB_TOKEN: 'ghp_secret_must_never_leak',
    GITHUB_REPO: 'https://github.com/octocat/portfolio',
    GITHUB_BRANCH: 'main',
  };

  const getCtx = createMockReqRes('GET');
  await handleStudioStatusRequest(getCtx.req, getCtx.res, env);
  assert.equal(getCtx.getStatus(), 200);
  assert.equal(getCtx.getRaw().includes('ghp_secret_must_never_leak'), false);
  assert.deepEqual(getCtx.getJson(), {
    ok: true,
    serverConfigured: true,
    repoSlug: 'octocat/portfolio',
    branch: 'main',
  });

  const badAuth = createMockReqRes('POST', { password: 'wrong' });
  await handleStudioStatusRequest(badAuth.req, badAuth.res, env);
  assert.equal(badAuth.getStatus(), 401);
  assert.equal(badAuth.getJson().authenticated, false);

  const goodAuth = createMockReqRes('POST', { password: '12345' });
  await handleStudioStatusRequest(goodAuth.req, goodAuth.res, env);
  assert.equal(goodAuth.getStatus(), 200);
  assert.equal(goodAuth.getJson().authenticated, true);
});

test('studio publish endpoint rejects invalid password and unconfigured env', async () => {
  const badPwd = createMockReqRes('POST', {
    password: 'wrong',
    content: DEFAULT_PORTFOLIO_CONTENT,
  });
  await handleStudioPublishRequest(badPwd.req, badPwd.res, {
    GITHUB_TOKEN: 'ghp_secret',
    GITHUB_REPO: 'octocat/portfolio',
  });
  assert.equal(badPwd.getStatus(), 401);

  const missingEnv = createMockReqRes('POST', {
    password: '12345',
    content: DEFAULT_PORTFOLIO_CONTENT,
  });
  await handleStudioPublishRequest(missingEnv.req, missingEnv.res, {});
  assert.equal(missingEnv.getStatus(), 503);
});

